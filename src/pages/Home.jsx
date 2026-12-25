import Hero from "../components/Hero";
import { Categories, NewArrivals, FestiveBanner, Story, Promise, Footer } from "../components/Sections";

export default function Home({ wish, onWish, onAdd }) {
  return (
    <>
      <Hero />
      <Categories />
      <section className="block" id="products">
        <NewArrivals wish={wish} onWish={onWish} onAdd={onAdd} />
        <div className="wrap">
          <FestiveBanner />
          <Story />
        </div>
      </section>
      <Promise />
      <Footer />
    </>
  );
}
