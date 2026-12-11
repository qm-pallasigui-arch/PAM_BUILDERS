import { BOOKING_URL } from "../../shared/inquiry";

export function BookingButton({
  className = "",
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  return (
    <a
      href={BOOKING_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`site-button ${className}`}
      onClick={onClick}
    >
      Book a Consultation<span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
