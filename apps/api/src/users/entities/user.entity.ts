import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  email: string;

  @Column()
  phone: string;

  @Column()
  name: string;

  @Column({ type: 'varchar', default: 'individual' })
  type: 'individual' | 'corporation';

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
