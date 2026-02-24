import { Injectable } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

interface CircuitState {
  failures: number;
  lastFailure: number;
  isOpen: boolean;
}

interface ResilientOptions {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  circuitThreshold?: number;
  circuitResetMs?: number;
}

const DEFAULT_OPTIONS: Required<ResilientOptions> = {
  timeout: 10000,
  retries: 3,
  retryDelay: 1000,
  circuitThreshold: 5,
  circuitResetMs: 60000,
};

@Injectable()
export class ResilientHttpService {
  private circuits = new Map<string, CircuitState>();

  constructor(
    @InjectPinoLogger(ResilientHttpService.name)
    private readonly logger: PinoLogger,
  ) {}

  async fetch(
    url: string,
    init?: RequestInit,
    opts?: ResilientOptions,
  ): Promise<Response> {
    const options = { ...DEFAULT_OPTIONS, ...opts };
    const circuitKey = new URL(url).hostname;

    // Circuit breaker check
    const circuit = this.getCircuit(circuitKey);
    if (circuit.isOpen) {
      const elapsed = Date.now() - circuit.lastFailure;
      if (elapsed < options.circuitResetMs) {
        this.logger.warn(
          { event: 'circuit_open', host: circuitKey },
          'Circuit breaker is open, rejecting request',
        );
        throw new Error(`Circuit breaker open for ${circuitKey}`);
      }
      // Half-open: try once
      circuit.isOpen = false;
    }

    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= options.retries; attempt++) {
      const startTime = Date.now();
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(
          () => controller.abort(),
          options.timeout,
        );

        const response = await fetch(url, {
          ...init,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        const latency = Date.now() - startTime;
        this.logger.info(
          {
            event: 'external_api_called',
            source: circuitKey,
            latency,
            success: response.ok,
            status: response.status,
            attempt,
          },
          `External API call: ${circuitKey}`,
        );

        // Reset circuit on success
        this.resetCircuit(circuitKey);

        return response;
      } catch (err) {
        const latency = Date.now() - startTime;
        lastError = err instanceof Error ? err : new Error(String(err));

        this.logger.warn(
          {
            event: 'external_api_called',
            source: circuitKey,
            latency,
            success: false,
            error: lastError.message,
            attempt,
          },
          `External API call failed (attempt ${attempt}/${options.retries})`,
        );

        this.recordFailure(circuitKey, options.circuitThreshold);

        if (attempt < options.retries) {
          const delay = options.retryDelay * Math.pow(2, attempt - 1);
          await this.sleep(delay);
        }
      }
    }

    throw lastError || new Error('All retries exhausted');
  }

  private getCircuit(key: string): CircuitState {
    if (!this.circuits.has(key)) {
      this.circuits.set(key, {
        failures: 0,
        lastFailure: 0,
        isOpen: false,
      });
    }
    return this.circuits.get(key)!;
  }

  private resetCircuit(key: string): void {
    this.circuits.set(key, {
      failures: 0,
      lastFailure: 0,
      isOpen: false,
    });
  }

  private recordFailure(key: string, threshold: number): void {
    const circuit = this.getCircuit(key);
    circuit.failures++;
    circuit.lastFailure = Date.now();
    if (circuit.failures >= threshold) {
      circuit.isOpen = true;
      this.logger.error(
        { event: 'circuit_opened', host: key, failures: circuit.failures },
        `Circuit breaker opened for ${key}`,
      );
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
