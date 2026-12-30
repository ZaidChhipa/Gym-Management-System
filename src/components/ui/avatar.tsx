import { initials } from "@/lib/format";

export function Avatar({ name, photo, size = 42 }: { name: string; photo?: string; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size }} aria-hidden={!photo}>
      {photo ? <img src={photo} alt="" /> : initials(name)}
    </span>
  );
}
