import { Icon } from "../components/Icon";
import { Footer } from "../components/Sections";

export default function Services() {
  const items = [
    ["truck", "Free Shipping", "On orders above ₹2,000"],
    ["shield", "Secure Payments", "100% safe and trusted"],
    ["box", "Easy Returns", "7-day return policy"],
    ["headset", "Customer Support", "Mon – Sat, 9 AM – 7 PM"],
  ];
  return (
    <>
      <section className="block">
        <div className="wrap">
          <div className="title"><h2>Our Services</h2><p>We're here to help you every step of the way</p></div>
          <div className="benefits services-page">
            <div className="wrap">
              {items.map(([icon, t, s]) => (
                <div className="benefit" key={t}>
                  <Icon name={icon} />
                  <div><b>{t}</b><span>{s}</span></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
