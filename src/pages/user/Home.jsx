import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Carousel from "../../components/user/Carousel";
import Aos from "aos";
import "aos/dist/aos.css";

const Courses = lazy(() => import("../../components/user/Courses"));
const News = lazy(() => import("../../components/user/News"));
const Gallery = lazy(() => import("../../components/user/Gallery"));
const Followers = lazy(() => import("../../components/user/Followers"));

function RefreshAosOnMount({ children }) {
  useEffect(() => {
    Aos.refreshHard();
  }, []);

  return children;
}

function DeferredHomeSection({ component: Component, componentProps }) {
  const sectionRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || shouldLoad) return undefined;

    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [shouldLoad]);

  const placeholder = (
    <div className="min-h-64 sm:min-h-80" aria-hidden="true" />
  );

  return (
    <div ref={sectionRef} aria-busy={!shouldLoad}>
      {shouldLoad ? (
        <Suspense fallback={placeholder}>
          <RefreshAosOnMount>
            <Component {...componentProps} />
          </RefreshAosOnMount>
        </Suspense>
      ) : (
        placeholder
      )}
    </div>
  );
}

export default function Home() {
  useEffect(() => {
    Aos.init({ duration: 2000 });
  }, []);
  return <div>
      {/* carosel section start  */}
      <Carousel />
    {/* carousel section end  */}

      {/* quick actions + value props */}
      <section className="w-full bg-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* quick actions */}
            <div className="lg:col-span-1 rounded-2xl border border-gray-200 bg-gradient-to-br from-[#002147] to-[#0b3a77] text-white p-6 shadow-sm">
              <h3 className="text-xl font-bold">Start your journey at PIU</h3>
              <p className="mt-2 text-sm text-white/80">
                Explore programs, news, and ways to connect with our team.
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <Link
                  to="/courses"
                  className="inline-flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/15 px-4 py-3 font-semibold"
                >
                  View programs
                </Link>
                <Link
                  to="/news"
                  className="inline-flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/15 px-4 py-3 font-semibold"
                >
                  News & events
                </Link>
                <Link
                  to="/contact-us"
                  className="inline-flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/15 px-4 py-3 font-semibold"
                >
                  Contact us
                </Link>
              </div>

              <div className="mt-5 text-xs text-white/70">
                Tip: If you already applied, check your email for updates.
              </div>
            </div>

            {/* why PIU */}
            <div className="lg:col-span-2">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Why choose PIU</h3>
                  <p className="mt-1 text-sm text-gray-600">
                    A student-first experience designed for real outcomes.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    title: "Quality learning",
                    desc: "Well-structured curriculum with practical focus.",
                    icon: "fa-solid fa-graduation-cap",
                  },
                  {
                    title: "Experienced faculty",
                    desc: "Guidance from skilled and supportive instructors.",
                    icon: "fa-solid fa-chalkboard-user",
                  },
                  {
                    title: "Modern environment",
                    desc: "Comfortable spaces for study and student life.",
                    icon: "fa-solid fa-building-columns",
                  },
                  {
                    title: "Career support",
                    desc: "Build skills that matter for your next step.",
                    icon: "fa-solid fa-briefcase",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
                    data-aos="fade-up"
                  >
                    <div className="flex items-start gap-4">
                      <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                        <i className={item.icon}></i>
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{item.title}</div>
                        <div className="mt-1 text-sm text-gray-600">{item.desc}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* stats strip */}
              <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50 p-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: "Programs", value: "20+" },
                    { label: "Students", value: "1,000+" },
                    { label: "Graduates", value: "5,000+" },
                    { label: "Years", value: "25+" },
                  ].map((s) => (
                    <div key={s.label} className="text-center">
                      <div className="text-2xl font-extrabold text-gray-900">{s.value}</div>
                      <div className="mt-1 text-xs text-gray-600">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* courses section start */}
      <DeferredHomeSection component={Courses} />
      {/* course section end */}

      {/* follower section start  */}

      <DeferredHomeSection component={Followers} />

      {/* follower section end  */}

      {/* news section start  */}
      <DeferredHomeSection component={News} />
      {/* news section end  */}

      {/* gallery section start  */}
      <DeferredHomeSection
        component={Gallery}
        componentProps={{ variant: "home" }}
      />
      {/* gallery section end  */}

      {/* gallery section start  */}
      {/* <President /> */}
      {/* gallery section end  */}
    </div>;
}
