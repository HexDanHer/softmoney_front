'use client'

import { useState, type FormEvent } from 'react'
import { Button } from '@/modules/hr/components/ui/button'
import { Input } from '@/modules/hr/components/ui/input'
import type { Contract, Employee } from '@/modules/hr/lib/employee-record'

export type ReentryDetails = {
  date: string
  role: string
  department: string
  contract: Contract
}

export function EmployeeReentryDialog({
  employee,
  onClose,
  onConfirm,
}: {
  employee: Employee
  onClose: () => void
  onConfirm: (details: ReentryDetails) => void
}) {
  const [date, setDate] = useState('')
  const [role, setRole] = useState(employee.cargo)
  const [department, setDepartment] = useState(employee.departamento)
  const [contractNumber, setContractNumber] = useState('')
  const [contractType, setContractType] = useState<Contract['type']>('Término indefinido')
  const [contractEndDate, setContractEndDate] = useState('')
  const [notes, setNotes] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    onConfirm({
      date,
      role: role.trim(),
      department: department.trim(),
      contract: {
        id: `contract-${employee.id}-reentry-${Date.now()}`,
        number: contractNumber.trim(),
        type: contractType,
        status: 'Vigente',
        startDate: date,
        ...(contractEndDate && { endDate: contractEndDate }),
        signedAt: date,
        ...(notes.trim() && { notes: notes.trim() }),
      },
    })
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-2 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-reentry-title"
        className="flex max-h-[min(90dvh,760px)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border bg-white p-4 shadow-2xl sm:p-6"
      >
        <header className="shrink-0 border-b pb-4">
          <h2 id="employee-reentry-title" className="text-xl font-semibold">Reingreso de trabajador</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Registra las condiciones de reingreso de {employee.nombre}. El expediente anterior se conservará.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto py-5 sm:grid-cols-2">
            <FormField label="Fecha de reingreso" type="date" value={date} onChange={setDate} required />
            <FormField label="Cargo al reingreso" value={role} onChange={setRole} required />
            <FormField label="Departamento al reingreso" value={department} onChange={setDepartment} required />
            <FormField label="Número del nuevo contrato" value={contractNumber} onChange={setContractNumber} required />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reentry-contract-type" className="text-sm font-medium">Tipo de contrato</label>
              <select
                id="reentry-contract-type"
                value={contractType}
                onChange={(event) => setContractType(event.target.value as Contract['type'])}
                className="h-10 rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option>Término indefinido</option>
                <option>Término fijo</option>
                <option>Obra o labor</option>
                <option>Aprendizaje</option>
                <option>Temporal</option>
              </select>
            </div>
            <FormField label="Vencimiento del contrato (opcional)" type="date" value={contractEndDate} onChange={setContractEndDate} min={date} />
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="reentry-notes" className="text-sm font-medium">Observaciones</label>
              <textarea
                id="reentry-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={3}
                className="rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </div>
          </div>
          <footer className="flex shrink-0 justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit">Confirmar reingreso</Button>
          </footer>
        </form>
      </div>
    </div>
  )
}

function FormField({
  label,
  type = 'text',
  value,
  onChange,
  required = false,
  min,
}: {
  label: string
  type?: 'text' | 'date'
  value: string
  onChange: (value: string) => void
  required?: boolean
  min?: string
}) {
  const id = `reentry-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        min={min}
      />
    </div>
  )
}
