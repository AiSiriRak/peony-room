import { NavLink } from "react-router-dom";

function Sidebar({ isOpen, onClose }) {
  const navLinkClass = ({ isActive }) =>
    isActive
      ? "px-4 py-2 rounded-button font-semibold text-body bg-light-pink text-dark-pink"
      : "px-4 py-2 rounded-button text-body text-black hover:text-dark-pink hover:bg-gray transition-colors";

  return (
    <aside
      className={`${
        isOpen ? "block" : "hidden"
      } w-full md:w-60 bg-white border-b md:border-b-0 md:border-r border-dark-gray md:sticky md:top-18 md:h-[calc(100dvh-4.5rem)] shrink-0`}
    >
      <nav className="p-4 flex flex-row md:flex-col gap-2">
        <NavLink to="/" end className={navLinkClass}>
          Home
        </NavLink>
        <NavLink to="/coworking-spaces" className={navLinkClass}>
          Co-working Spaces
        </NavLink>
        <NavLink to="/reservations" end className={navLinkClass}>
          Reservations
        </NavLink>
        <NavLink to="/invitations" end className={navLinkClass}>
          Invitations
        </NavLink>
      </nav>
    </aside>
  );
}
export default Sidebar;
