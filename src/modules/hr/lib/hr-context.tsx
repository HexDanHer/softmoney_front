"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { ReentryDetails } from "@/modules/hr/components/lobby/employee-reentry-dialog";
import type { ProfileInformation } from "@/modules/hr/components/lobby/my-profile";
import type { EmployeeHistory } from "@/modules/hr/lib/employee-history";
import type { Employee, LeaveRequest } from "@/modules/hr/lib/employee-record";
import {
  createEmployeeRecord,
  createLeaveRequestRecord,
  fetchEmployees,
  fetchHrProfile,
  reenterEmployeeRecord,
  retireEmployeeRecord,
  saveHrProfile,
  updateEmployeeRecord,
  updateLeaveRequestStatusRecord,
  type EmployeeApiRecord,
} from "@/modules/hr/lib/hr-api";
import { useAuth } from "@/shared/auth/auth-context";

const initialProfileInformation: ProfileInformation = {
  birthDate: "",
  documentType: "",
  documentNumber: "",
  personalEmail: "",
  phone: "",
  address: "",
  emergencyContactName: "",
  emergencyContactRelationship: "",
  emergencyContactPhone: "",
};

type HrContextValue = {
  activeEmployees: Employee[];
  retiredEmployees: Employee[];
  employeeHistories: Record<string, EmployeeHistory>;
  profileInformation: ProfileInformation;
  isLoading: boolean;
  error: string | null;
  reloadHr: () => Promise<void>;
  setProfileInformation: (info: ProfileInformation) => Promise<void>;
  addEmployee: (employee: Omit<Employee, "id">) => Promise<void>;
  retireEmployee: (employee: Employee) => Promise<void>;
  reenterEmployee: (employee: Employee, details: ReentryDetails) => Promise<void>;
  updateEmployee: (employee: Employee, history: EmployeeHistory) => Promise<void>;
  addIncapacity: (employeeId: string, request: LeaveRequest) => Promise<void>;
  updateIncapacityStatus: (
    employeeId: string,
    requestId: string,
    status: LeaveRequest["status"],
  ) => Promise<void>;
  addPermission: (employeeId: string, request: LeaveRequest) => Promise<void>;
  updatePermissionStatus: (
    employeeId: string,
    requestId: string,
    status: LeaveRequest["status"],
  ) => Promise<void>;
};

const HrContext = createContext<HrContextValue | null>(null);

function splitRecords(records: EmployeeApiRecord[]) {
  const active: Employee[] = [];
  const retired: Employee[] = [];
  const histories: Record<string, EmployeeHistory> = {};

  for (const record of records) {
    const { isRetired, history, ...employee } = record;
    if (history) {
      histories[employee.id] = history;
    }
    if (isRetired || employee.estado === "Inactivo") {
      retired.push(employee);
    } else {
      active.push(employee);
    }
  }
  return { active, retired, histories };
}

type HrProviderProps = {
  /** Los datos de RRHH se descargan la primera vez que el módulo se activa. */
  enabled?: boolean;
  children: ReactNode;
};

export function HrProvider({ enabled = true, children }: HrProviderProps) {
  const { session } = useAuth();
  const [activeEmployees, setActiveEmployees] = useState<Employee[]>([]);
  const [retiredEmployees, setRetiredEmployees] = useState<Employee[]>([]);
  const [employeeHistories, setEmployeeHistories] = useState<Record<string, EmployeeHistory>>({});
  const [profileInformation, setProfileInformationState] = useState<ProfileInformation>(
    initialProfileInformation,
  );
  // Empieza en true para no mostrar "sin registros" antes de la primera carga.
  const [isLoading, setIsLoading] = useState(true);
  const loadedSession = useRef<typeof session>(null);
  const [error, setError] = useState<string | null>(null);

  const reloadHr = useCallback(async () => {
    if (!session) return;
    setIsLoading(true);
    setError(null);
    try {
      const [records, profile] = await Promise.all([
        fetchEmployees(),
        fetchHrProfile(),
      ]);
      const { active, retired, histories } = splitRecords(records);
      setActiveEmployees(active);
      setRetiredEmployees(retired);
      setEmployeeHistories(histories);
      setProfileInformationState({
        ...initialProfileInformation,
        ...profile,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar la información de Recursos Humanos desde Django.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (enabled && session && loadedSession.current !== session) {
      loadedSession.current = session;
      void reloadHr();
    }
  }, [enabled, session, reloadHr]);

  const setProfileInformation = useCallback(async (info: ProfileInformation) => {
    setError(null);
    const saved = await saveHrProfile(info);
    setProfileInformationState({
      ...initialProfileInformation,
      ...saved,
    });
  }, []);

  const addEmployee = useCallback(async (employee: Omit<Employee, "id">) => {
    setError(null);
    const created = await createEmployeeRecord(employee);
    const { history, isRetired, ...clean } = created;
    if (history) {
      setEmployeeHistories((current) => ({ ...current, [clean.id]: history }));
    }
    if (isRetired || clean.estado === "Inactivo") {
      setRetiredEmployees((current) => [...current, clean]);
    } else {
      setActiveEmployees((current) => [...current, clean]);
    }
  }, []);

  const retireEmployee = useCallback(async (employee: Employee) => {
    setError(null);
    const updated = await retireEmployeeRecord(employee.id);
    const { history, isRetired: _isRetired, ...clean } = updated;
    void _isRetired;
    setActiveEmployees((current) => current.filter((item) => item.id !== employee.id));
    setRetiredEmployees((current) =>
      current.some((item) => item.id === clean.id)
        ? current.map((item) => (item.id === clean.id ? clean : item))
        : [...current, clean],
    );
    if (history) {
      setEmployeeHistories((current) => ({ ...current, [clean.id]: history }));
    }
  }, []);

  const reenterEmployee = useCallback(
    async (employee: Employee, details: ReentryDetails) => {
      setError(null);
      const updated = await reenterEmployeeRecord(employee.id, details);
      const { history, isRetired: _isRetired, ...clean } = updated;
      void _isRetired;
      setRetiredEmployees((current) => current.filter((item) => item.id !== employee.id));
      setActiveEmployees((current) => [
        ...current.filter((item) => item.id !== clean.id),
        clean,
      ]);
      if (history) {
        setEmployeeHistories((current) => ({ ...current, [clean.id]: history }));
      }
    },
    [],
  );

  const updateEmployee = useCallback(
    async (employee: Employee, history: EmployeeHistory) => {
      setError(null);
      const updated = await updateEmployeeRecord(employee.id, employee, history);
      const { history: savedHistory, isRetired: _isRetired, ...clean } = updated;
      void _isRetired;
      setActiveEmployees((current) =>
        current.map((item) => (item.id === clean.id ? clean : item)),
      );
      setRetiredEmployees((current) =>
        current.map((item) => (item.id === clean.id ? clean : item)),
      );
      setEmployeeHistories((current) => ({
        ...current,
        [clean.id]: savedHistory ?? history,
      }));
    },
    [],
  );

  const addLeaveRequest = useCallback(
    async (employeeId: string, request: LeaveRequest) => {
      setError(null);
      const created = await createLeaveRequestRecord(employeeId, request);
      setActiveEmployees((current) =>
        current.map((employee) =>
          employee.id === employeeId
            ? { ...employee, leaveRequests: [...(employee.leaveRequests ?? []), created] }
            : employee,
        ),
      );
    },
    [],
  );

  const updateLeaveRequestStatus = useCallback(
    async (
      employeeId: string,
      requestId: string,
      type: LeaveRequest["type"],
      status: LeaveRequest["status"],
    ) => {
      setError(null);
      const updated = await updateLeaveRequestStatusRecord(requestId, status);
      setActiveEmployees((current) =>
        current.map((employee) =>
          employee.id === employeeId
            ? {
                ...employee,
                leaveRequests: employee.leaveRequests?.map((request) =>
                  request.id === requestId && request.type === type
                    ? { ...request, status: updated.status }
                    : request,
                ),
              }
            : employee,
        ),
      );
    },
    [],
  );

  const addIncapacity = useCallback(
    (employeeId: string, request: LeaveRequest) => addLeaveRequest(employeeId, request),
    [addLeaveRequest],
  );

  const updateIncapacityStatus = useCallback(
    (employeeId: string, requestId: string, status: LeaveRequest["status"]) =>
      updateLeaveRequestStatus(employeeId, requestId, "Incapacidad", status),
    [updateLeaveRequestStatus],
  );

  const addPermission = useCallback(
    (employeeId: string, request: LeaveRequest) => addLeaveRequest(employeeId, request),
    [addLeaveRequest],
  );

  const updatePermissionStatus = useCallback(
    (employeeId: string, requestId: string, status: LeaveRequest["status"]) =>
      updateLeaveRequestStatus(employeeId, requestId, "Permiso", status),
    [updateLeaveRequestStatus],
  );

  const value = useMemo(
    () => ({
      activeEmployees,
      retiredEmployees,
      employeeHistories,
      profileInformation,
      isLoading,
      error,
      reloadHr,
      setProfileInformation,
      addEmployee,
      retireEmployee,
      reenterEmployee,
      updateEmployee,
      addIncapacity,
      updateIncapacityStatus,
      addPermission,
      updatePermissionStatus,
    }),
    [
      activeEmployees,
      retiredEmployees,
      employeeHistories,
      profileInformation,
      isLoading,
      error,
      reloadHr,
      setProfileInformation,
      addEmployee,
      retireEmployee,
      reenterEmployee,
      updateEmployee,
      addIncapacity,
      updateIncapacityStatus,
      addPermission,
      updatePermissionStatus,
    ],
  );

  return <HrContext.Provider value={value}>{children}</HrContext.Provider>;
}

export function useHr() {
  const context = useContext(HrContext);
  if (!context) throw new Error("useHr debe usarse dentro de HrProvider.");
  return context;
}
