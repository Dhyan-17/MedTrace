import { useRef } from 'react'
import { Trash2, Upload, FileText } from 'lucide-react'
import { useProfile, useDeleteDocument } from '../../api/hooks/useStudentApi'
import { useQueryClient } from '@tanstack/react-query'
import api from '../../api/axiosInstance'
import toast from 'react-hot-toast'
import { formatDate } from '../../utils/dateUtils'

export default function DocumentsPage() {
  const { data: user, isLoading } = useProfile()
  const deleteMutation = useDeleteDocument()
  const fileRef = useRef(null)
  const qc = useQueryClient()

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    formData.append('label', file.name)
    try {
      await api.post('/profile/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Document uploaded')
      qc.invalidateQueries({ queryKey: ['profile'] })
    } catch { toast.error('Upload failed') }
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleDelete = async (docId) => {
    if (!confirm('Delete this document?')) return
    try {
      await deleteMutation.mutateAsync(docId)
      toast.success('Document deleted')
    } catch { toast.error('Delete failed') }
  }

  return (
    <div className="card space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-gray-800">Documents</h2>
        <button onClick={() => fileRef.current?.click()} className="btn-secondary text-sm">
          <Upload size={15} /> Upload
        </button>
        <input ref={fileRef} type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={handleUpload} />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-16 rounded-card" />)}
        </div>
      ) : user?.documents?.length === 0 ? (
        <div className="empty-state">
          <FileText size={36} className="text-gray-300 mb-3" />
          <p className="text-gray-500">No documents uploaded</p>
          <p className="text-sm text-gray-400 mt-1">Upload PDFs or images (ID, certificates, etc.)</p>
        </div>
      ) : (
        <div className="space-y-3">
          {user?.documents?.map(doc => (
            <div key={doc._id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
              <FileText size={20} className="text-teal-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{doc.label}</p>
                <p className="text-xs text-gray-400 mono">{formatDate(doc.uploadedAt)}</p>
              </div>
              <a href={doc.fileUrl} target="_blank" className="text-xs text-teal-600 hover:underline">View</a>
              <button onClick={() => handleDelete(doc._id)} className="p-1.5 text-gray-400 hover:text-danger-500 transition-colors">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
