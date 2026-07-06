import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useProfile, useUpdateAcademicDetails } from '../../api/hooks/useStudentApi'
import toast from 'react-hot-toast'

export default function AcademicDetailsPage() {
  const { data: user, isLoading } = useProfile()
  const updateMutation = useUpdateAcademicDetails()
  const { register, handleSubmit, reset } = useForm()

  useEffect(() => {
    if (user) reset({ academicDetails: user.academicDetails })
  }, [user, reset])

  const onSubmit = async (data) => {
    try {
      await updateMutation.mutateAsync(data)
      toast.success('Academic details updated')
    } catch { toast.error('Failed to update') }
  }

  if (isLoading) return <div className="card space-y-4"><div className="skeleton h-10 w-full" /></div>

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5">
      <h2 className="font-bold text-gray-800">Academic Details</h2>
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="label">MedID</label>
          <p className="mono text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">{user?.medId}</p>
        </div>
        {[
          { label: 'Course', key: 'academicDetails.course' },
          { label: 'Batch Year', key: 'academicDetails.batch' },
          { label: 'Institution', key: 'academicDetails.institution' },
          { label: 'University', key: 'academicDetails.university' },
          { label: 'Roll Number', key: 'academicDetails.rollNumber' },
        ].map(f => (
          <div key={f.key} className={f.key.includes('institution') || f.key.includes('university') ? 'col-span-2' : ''}>
            <label className="label">{f.label}</label>
            <input className="input" {...register(f.key)} />
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <button type="submit" disabled={updateMutation.isPending} className="btn-primary">
          {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}
