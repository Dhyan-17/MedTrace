import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useChangePassword } from '../../api/hooks/useStudentApi'
import toast from 'react-hot-toast'

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, 'Minimum 8 characters'),
  confirmNewPassword: z.string(),
}).refine(d => d.newPassword === d.confirmNewPassword, {
  message: 'Passwords do not match',
  path: ['confirmNewPassword'],
})

export default function SecurityPage() {
  const [show, setShow] = useState(false)
  const changeMutation = useChangePassword()
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async (data) => {
    try {
      await changeMutation.mutateAsync(data)
      toast.success('Password changed successfully')
      reset()
    } catch (err) {
      toast.error(err?.message || 'Failed to change password')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5">
      <h2 className="font-bold text-gray-800">Security</h2>
      <p className="text-sm text-gray-500">Change your account password</p>

      {[
        { label: 'Current Password', key: 'currentPassword' },
        { label: 'New Password', key: 'newPassword' },
        { label: 'Confirm New Password', key: 'confirmNewPassword' },
      ].map(f => (
        <div key={f.key}>
          <label className="label">{f.label}</label>
          <div className="relative">
            <input className={`input pr-10 ${errors[f.key] ? 'input-error' : ''}`}
              type={show ? 'text' : 'password'} {...register(f.key)} />
            <button type="button" onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              {show ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors[f.key] && <p className="mt-1 text-xs text-danger-500">{errors[f.key]?.message}</p>}
        </div>
      ))}

      <div className="flex justify-end">
        <button type="submit" disabled={changeMutation.isPending} className="btn-primary">
          {changeMutation.isPending ? 'Saving...' : 'Change Password'}
        </button>
      </div>
    </form>
  )
}
