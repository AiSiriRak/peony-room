import { NavLink } from "react-router-dom";

function Sidebar() {
  const navLinkClass = ({ isActive }) =>
    isActive
      ? "px-4 py-2 rounded-button font-semibold text-body bg-light-pink text-dark-pink"
      : "px-4 py-2 rounded-button text-body text-black hover:text-dark-pink hover:bg-gray transition-colors";

  return (
    <aside className="w-full md:w-60 bg-white border-b md:border-b-0 md:border-r border-dark-gray md:sticky md:top-16 md:h-[calc(100dvh-4rem)] shrink-0">
      <nav className="p-4 flex flex-row md:flex-col gap-2">
        <NavLink to="/" end className={navLinkClass}>
          Home
        </NavLink>
        <NavLink to="/coworking-spaces" className={navLinkClass}>
          Co-working Spaces
        </NavLink>
      </nav>
    </aside>
  );
}
export default Sidebar;
