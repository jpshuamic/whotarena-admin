interface AdminScreenPlaceholderProps {
  screenNumber: number;
  title: string;
}

export function AdminScreenPlaceholder({
  screenNumber,
  title,
}: AdminScreenPlaceholderProps) {
  return (
    <div className="p-8">
      <p className="text-sm text-yellow-400 mb-2">Admin Dashboard</p>
      <h1 className="text-2xl font-bold text-white">
        Screen {screenNumber}: {title}
      </h1>
      <p className="text-blue-400 mt-4">WhotArena Admin — scaffold ready</p>
    </div>
  );
}
