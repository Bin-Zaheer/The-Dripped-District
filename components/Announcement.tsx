import Link from "next/link";

const announcements = [
  {
    id: 1,
    text: "EXPLORE THE LATEST ARRIVALS",
    href: "/latest-arrivals",
  },
  {
    id: 2,
    text: "DISCOVER PREMIUM STREETWEAR & FOOTWEAR",
    href: "/collections",
  },
  {
    id: 3,
    text: "EXPLORE OUR LATEST BRANDS",
    href: "/brands",
  },
  {
    id: 4,
    text: "FIND YOUR NEXT EVERYDAY ROTATION",
    href: "/footwear",
  },
];

export default function AnnouncementBar() {
  return (
    <div
      className="dd-announcement"
      role="region"
      aria-label="Store announcements"
    >
      <div className="dd-announcement__viewport">
        <div className="dd-announcement__track">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="dd-announcement__group"
              aria-hidden={copy === 1}
            >
              {announcements.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  tabIndex={copy === 1 ? -1 : 0}
                  className="dd-announcement__item"
                >
                  <span className="dd-announcement__dot">
                    •
                  </span>

                  <span>{item.text}</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
