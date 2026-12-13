import type { ReentryDetails } from "@/modules/hr/components/lobby/employee-reentry-dialog";
import type { ProfileInformation } from "@/modules/hr/components/lobby/my-profile";
import type { EmployeeHistory } from "@/modules/hr/lib/employee-history";
import type { Employee, LeaveRequest } from "@/modules/hr/lib/employee-record";
import { apiRequest, getToken } from "@/shared/lib/http";

export type EmployeeApiRecord = Employee & {
  isRetired?: boolean;
  history?: EmployeeHistory;
};

let prefetched: { token: string; request: Promise<EmployeeApiRecord[]> } | null = null;

/** Adelanta la consulta de empleados mientras se valida la sesión guardada. */
export function prefetchEmployees() {
  const token = getToken("access");
  if (!token) return;
  const request = apiRequest<EmployeeApiRecord[]>("/hr/employees/");
  request.catch(() => undefined); // El error se gestiona al consumir la respuesta.
  prefetched = { token, request };
}

export function fetchEmployees() {
  const pending = prefetched;
  prefetched = null;
  // Se usa una sola vez y solo si pertenece a la misma sesión.
  if (pending && pending.token === getToken("access")) return pending.request;
  return apiRequest<EmployeeApiRecord[]>("/hr/employees/");
}

export function createEmployeeRecord(employee: Omit<Employee, "id">) {
  return apiRequest<EmployeeApiRecord>("/hr/employees/", {
    method: "POST",
    body: employee,
  });
}

export function updateEmployeeRecord(
  id: string,
  employee: Employee,
  history?: EmployeeHistory,
) {
  return apiRequest<EmployeeApiRecord>(`/hr/employees/${encodeURIComponent(id)}/`, {
    method: "PATCH",
    body: {
      ...employee,
      ...(history ? { history } : {}),
    },
  });
}

export function retireEmployeeRecord(id: string) {
  return apiRequest<EmployeeApiRecord>(
    `/hr/employees/${encodeURIComponent(id)}/retire/`,
    {
      method: "POST",
    },
  );
}

export function reenterEmployeeRecord(id: string, details: ReentryDetails) {
  return apiRequest<EmployeeApiRecord>(
    `/hr/employees/${encodeURIComponent(id)}/reenter/`,
    {
      method: "POST",
      body: details,
    },
  );
}

export function createLeaveRequestRecord(
  employeeId: string,
  request: LeaveRequest,
) {
  return apiRequest<LeaveRequest>("/hr/leave-requests/", {
    method: "POST",
    body: {
      ...request,
      employee: employeeId,
    },
  });
}

export function updateLeaveRequestStatusRecord(
  requestId: string,
  status: LeaveRequest["status"],
) {
  return apiRequest<LeaveRequest>(
    `/hr/leave-requests/${encodeURIComponent(requestId)}/`,
    {
      method: "PATCH",
      body: { status },
    },
  );
}

export function fetchHrProfile() {
  return apiRequest<ProfileInformation>("/hr/profile/");
}

export function saveHrProfile(information: ProfileInformation) {
  return apiRequest<ProfileInformation>("/hr/profile/", {
    method: "PATCH",
    body: information,
  });
}
