import { Role } from "@prisma/client";

// Define which roles can access each section
export const ROLE_PERMISSIONS: Record<string, Role[]> = {
  // Secções internas (staff)
  dashboard: [Role.ADMIN, Role.FINANCEIRO, Role.OPERACAO, Role.ATENDIMENTO],
  produtos: [Role.ADMIN, Role.ATENDIMENTO],
  clientes: [Role.ADMIN, Role.FINANCEIRO, Role.ATENDIMENTO],
  pedidos: [Role.ADMIN, Role.OPERACAO, Role.ATENDIMENTO],
  agenda: [Role.ADMIN, Role.OPERACAO, Role.ATENDIMENTO],
  cobranças: [Role.ADMIN, Role.FINANCEIRO],
  financeiro: [Role.ADMIN, Role.FINANCEIRO],
  utilizadores: [Role.ADMIN],
  // Portal do cliente
  portal: [Role.CLIENTE],
};

export const STAFF_ROLES: Role[] = [Role.ADMIN, Role.FINANCEIRO, Role.OPERACAO, Role.ATENDIMENTO];
export const isStaff = (role: Role) => STAFF_ROLES.includes(role);

export function canAccess(section: string, role: Role): boolean {
  const allowed = ROLE_PERMISSIONS[section];
  if (!allowed) return false;
  return allowed.includes(role);
}

export function requireRole(userRole: Role, allowedRoles: Role[]): boolean {
  return allowedRoles.includes(userRole);
}
