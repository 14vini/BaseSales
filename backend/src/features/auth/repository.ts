import { prisma } from '../../infrastructure/prisma';
import { hashPassword } from '../../shared/auth';

export interface OperatorInput {
  name: string;
  email: string;
  password: string;
}

export interface OperatorRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

/** Function to create an operator with a hashed password. */
export async function createOperator({
  name,
  email,
  password,
}: OperatorInput): Promise<OperatorRecord> {
  const passwordHash = await hashPassword(password);
  return prisma.operator.create({ data: { name, email, passwordHash } });
}

/** Function to find an operator by email. */
export function findOperatorByEmail(email: string): Promise<OperatorRecord | null> {
  return prisma.operator.findUnique({ where: { email } });
}

/** Function to count operators, used to gate the env credential fallback. */
export function countOperators(): Promise<number> {
  return prisma.operator.count();
}
