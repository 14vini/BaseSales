import { prisma } from '../../infrastructure/prisma';
import { hashPassword, type OperatorRoleId } from '../../shared/auth';

export interface OperatorInput {
  name: string;
  email: string;
  password: string;
  role?: OperatorRoleId;
}

export interface OperatorRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: OperatorRoleId;
  createdAt: Date;
}

/** Function to create an operator with a hashed password. */
export async function createOperator({
  name,
  email,
  password,
  role,
}: OperatorInput): Promise<OperatorRecord> {
  const passwordHash = await hashPassword(password);
  return prisma.$transaction(async (tx) => {
    const existing = await tx.operator.count();
    return tx.operator.create({
      data: {
        name,
        email,
        passwordHash,
        role: role ?? (existing === 0 ? 'ADMIN' : 'CASHIER'),
      },
    });
  });
}

/** Function to find an operator by email. */
export function findOperatorByEmail(email: string): Promise<OperatorRecord | null> {
  return prisma.operator.findUnique({ where: { email } });
}

/** Function to count operators, used to gate the env credential fallback. */
export function countOperators(): Promise<number> {
  return prisma.operator.count();
}
