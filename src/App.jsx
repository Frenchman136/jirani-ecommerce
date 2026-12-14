import { lazy } from 'react'
import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import Layout from './components/Layout'
import RequireUser from './components/RequireUser'
import { Empty, Page } from './components/ui'
import Home from './pages/Home'
import Browse from './pages/Browse'

const Listing = lazy(() => import('./pages/Listing'))
const Cart = lazy(() => import('./pages/Cart'))
const SignIn = lazy(() => import('./pages/SignIn'))
const Orders = lazy(() => import('./pages/Orders'))
const OrderDetail = lazy(() => import('./pages/OrderDetail'))
const Join = lazy(() => import('./pages/Join'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Wallet = lazy(() => import('./pages/Wallet'))
const Transport = lazy(() => import('./pages/Transport'))
const Account = lazy(() => import('./pages/Account'))
const Admin = lazy(() => import('./pages/Admin'))
const Business = lazy(() => import('./pages/Business'))
const Info = lazy(() => import('./pages/Info'))
const Saved = lazy(() => import('./pages/Saved'))
const Earn = lazy(() => import('./pages/Earn'))
const CategoryPage = lazy(() => import('./pages/CategoryPage'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Receipt = lazy(() => import('./pages/Receipt'))
const RideRequest = lazy(() => import('./pages/RideRequest'))
const RideHome = lazy(() => import('./pages/RideHome'))
const RideBook = lazy(() => import('./pages/RideBook'))
const Malls = lazy(() => import('./pages/Malls'))
const Mall = lazy(() => import('./pages/Mall'))
const Categories = lazy(() => import('./pages/Categories'))
const Jobs = lazy(() => import('./pages/Jobs'))
const JobDetail = lazy(() => import('./pages/JobDetail'))
const PostVacancy = lazy(() => import('./pages/PostVacancy'))
const MyVacancies = lazy(() => import('./pages/MyVacancies'))
const PostJob = lazy(() => import('./pages/PostJob'))
const Requests = lazy(() => import('./pages/Requests'))
const RequestDetail = lazy(() => import('./pages/RequestDetail'))
const OpenJobs = lazy(() => import('./pages/OpenJobs'))

const guard = (el) => <RequireUser>{el}</RequireUser>

// Older links used /malls; keep them working.
function OldMarketLink() { const { id } = useParams(); return <Navigate to={`/markets/${id}`} replace /> }

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/c/:id" element={<CategoryPage />} />
        <Route path="/business/:id" element={<Business />} />
        {['help', 'terms', 'privacy'].map((page) => <Route key={page} path={`/${page}`} element={<Info key={page} page={page} />} />)}
        <Route path="/listing/:id" element={<Listing />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/earn" element={<Earn />} />
        <Route path="/vendor" element={<Earn />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/ride" element={<RideHome />} />
        <Route path="/ride/:type" element={<RideRequest />} />
        <Route path="/ride/:type/:driverId" element={guard(<RideBook />)} />
        <Route path="/malls" element={<Navigate to="/markets" replace />} />
        <Route path="/malls/:id" element={<OldMarketLink />} />
        <Route path="/markets" element={<Malls />} />
        <Route path="/markets/:id" element={<Mall />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/post-vacancy" element={guard(<PostVacancy />)} />
        <Route path="/my-vacancies" element={guard(<MyVacancies />)} />
        <Route path="/post-job" element={guard(<PostJob />)} />
        <Route path="/requests" element={guard(<Requests />)} />
        <Route path="/requests/:id" element={guard(<RequestDetail />)} />
        <Route path="/open-jobs" element={guard(<OpenJobs />)} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/orders" element={guard(<Orders />)} />
        <Route path="/notifications" element={guard(<Notifications />)} />
        <Route path="/orders/:id/receipt" element={guard(<Receipt />)} />
        <Route path="/orders/:id" element={guard(<OrderDetail />)} />
        <Route path="/join" element={guard(<Join />)} />
        <Route path="/dashboard" element={guard(<Dashboard />)} />
        <Route path="/wallet" element={guard(<Wallet />)} />
        <Route path="/transport" element={guard(<Transport />)} />
        <Route path="/account" element={guard(<Account />)} />
        {/* Demo only: the backend must restrict this to admins. */}
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Page title="Page not found"><Empty text="That page does not exist." to="/" action="Go home" /></Page>} />
      </Route>
    </Routes>
  )
}
