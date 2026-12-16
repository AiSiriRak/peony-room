export function ReservationSpaceSummary({ space }) {
  if (!space) return null;

  return (
    <div className="mt-3 p-4 rounded-button bg-light-pink/50 border border-dark-pink/20 flex flex-col gap-1">
      <p className="text-body font-bold text-black">{space.name}</p>
      <p className="text-small text-black/70">{space.address}</p>
      <p className="text-small text-black/70">
        Hours: {space.openTime} — {space.closeTime} &bull; Max Capacity:{" "}
        {space.maximumCapacity}
      </p>
    </div>
  );
}
