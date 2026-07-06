import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useProfile, useUpdatePersonalInfo } from '../../api/hooks/useStudentApi'
import toast from 'react-hot-toast'

export default function PersonalInfoPage() {
  const { data: user, isLoading } = useProfile()
  const updateMutation = useUpdatePersonalInfo()
  const { register, handleSubmit, reset } = useForm()

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        'profile.gender': user.profile?.gender,
        'profile.dob': user.profile?.dob?.slice(0, 10),
        'profile.bloodGroup': user.profile?.bloodGroup,
        'profile.phone': user.profile?.phone,
        'profile.address': user.profile?.address,
        'profile.emergencyContactName': user.profile?.emergencyContactName,
        'profile.emergencyContactPhone': user.profile?.emergencyContactPhone,
      })
    }
  }, [user, reset])

  const onSubmit = async (data) => {
    try {
      await updateMutation.mutateAsync({
        name: data.name,
        profile: {
          gender: data['profile.gender'],
          dob: data['profile.dob'],
          bloodGroup: data['profile.bloodGroup'],
          phone: data['profile.phone'],
          address: data['profile.address'],
          emergencyContactName: data['profile.emergencyContactName'],
          emergencyContactPhone: data['profile.emergencyContactPhone'],
        },
      })
      toast.success('Personal info updated')
    } catch { toast.error('Failed to update') }
  }

  if (isLoading) return <div className="card space-y-4"><div className="skeleton h-10 w-full" /><div className="skeleton h-10 w-full" /></div>

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5">
      <h2 className="font-bold text-gray-800">Personal Information</h2>
      <p className="text-xs text-gray-400 -mt-3">You appear as: <strong className="text-teal-600">Dr. {user?.name}</strong></p>

      {[
        { label: 'Full Name', key: 'name', type: 'text' },
        { label: 'Gender', key: 'profile.gender', type: 'text' },
        { label: 'Date of Birth', key: 'profile.dob', type: 'date' },
        { label: 'Blood Group', key: 'profile.bloodGroup', type: 'text' },
        { label: 'Phone', key: 'profile.phone', type: 'tel' },
        { label: 'Address', key: 'profile.address', type: 'text' },
        { label: 'Emergency Contact Name', key: 'profile.emergencyContactName', type: 'text' },
        { label: 'Emergency Contact Phone', key: 'profile.emergencyContactPhone', type: 'tel' },
      ].map(f => (
        <div key={f.key}>
          <label className="label">{f.label}</label>
          <input className="input" type={f.type} {...register(f.key)} />
        </div>
      ))}

      <div className="flex justify-end pt-2">
        <button type="submit" disabled={updateMutation.isPending} className="btn-primary">
          {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}
