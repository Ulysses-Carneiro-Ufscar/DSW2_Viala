import { Outlet } from 'react-router';
import { Header } from '../components/Header';

export default function Layout() {
  return (
    <div className="w-full min-h-screen mx-auto bg-white shadow-xl flex flex-col md:w-[calc(100%-3rem)] md:min-h-[calc(100vh-3rem)] md:my-6 md:rounded-2xl md:border md:border-slate-200 lg:w-full lg:min-h-screen lg:my-0 lg:rounded-none lg:border-0 lg:shadow-none">
      <Header />
      <Outlet />
    </div>
  );
}
