import { Outlet } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { setMobileSidebar } from '../store/slices/uiSlice'
import Sidebar from '../components/layout/Sidebar'
import Topbar  from '../components/layout/Topbar'

export default function DashboardLayout() {
  const dispatch      = useDispatch()
  const mobileSidebar = useSelector((s) => s.ui.mobileSidebar)

  return (
    <div className="flex h-screen overflow-hidden bg-surface-50">

      {/* Mobile backdrop */}
      {mobileSidebar && (
        <div
          className="fixed inset-0 z-20 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => dispatch(setMobileSidebar(false))}
        />
      )}

      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
          <Outlet />
        </main>
      </div>

    </div>
  )
}
