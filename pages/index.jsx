import Header from "@/components/layouts/Home/Header";
import TrendHouses from "@/components/layouts/Home/TrendHouses";
import Stats from '@/components/layouts/Home/Stats'
import About from "@/components/layouts/Home/About";
import TopProperties from "@/components/layouts/Home/TopProperties";
import Contact from "@/components/layouts/Home/Contact";
import FAQ from "@/components/layouts/Home/FAQ";

export const getStaticProps = async () => {
  try {
      const { default: dbConnect } = await import("@/src/lib/dbConnect");
    const { default: Property } = await import("@/src/Models/Property");
    
    dbConnect()

    let property = await Property.find({}).populate({
      path: "owner",
      // match: { isAvailable: true },
      options: { sort: { createdAt: -1 } },
    });

    // let comments = await commentsModel.find({}).populate('productId')

    // console.log(property)

    return {
      props: {
        properties: JSON.parse(JSON.stringify(property)),
        // comments: JSON.parse(JSON.stringify(comments))

      },
      revalidate: 60 * 60 * 12 // 12H 
    }


  } catch (err) {
    return {
      props: { err: "there is an unknown err" }
    }
  }
}

export default function Home({properties}) {
  console.log(properties)

  return (
    <div
      className=""
    >
      <Header />
      <About />
      <TrendHouses properties={properties} />
      <Stats />
      <TopProperties properties={properties} />
      <FAQ />
      <Contact />
    </div>
  );
}
