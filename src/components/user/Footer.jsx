import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { v2 } from "../../utils/api";
import {
  FaFacebook,
  FaTwitter,
  FaYoutube,
  FaTelegram,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope
} from "react-icons/fa";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscriptionState, setSubscriptionState] = useState({ status: "idle", message: "" });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const result = params.get("subscription");
    const messages = {
      unsubscribed: { status: "success", message: "You have been unsubscribed from PIU email updates." },
      invalid: { status: "error", message: "That subscription link is invalid or has already been used." },
    };

    if (result && messages[result]) {
      setSubscriptionState(messages[result]);
      params.delete("subscription");
      const query = params.toString();
      window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
    }
  }, []);

  async function handleSubscribe(event) {
    event.preventDefault();
    setSubscriptionState({ status: "loading", message: "Submitting your email..." });

    try {
      const response = await v2.subscribeNewsletter(email.trim());
      setEmail("");
      setSubscriptionState({
        status: "success",
        message: response.message || "Thanks for subscribing. You will receive PIU email updates.",
      });
    } catch (error) {
      setSubscriptionState({
        status: "error",
        message: error.response?.data?.message || "We could not submit your subscription. Please try again.",
      });
    }
  }

  return <footer className="w-full font-robotoSlab">
    <div className="w-full bg-green-800 px-4 py-8 font-montserrat text-white sm:px-6 lg:px-8 lg:pt-20">
        <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-4 xl:gap-5">
            <div className="pr-3">
              <h2 className="text-2xl">About Us</h2>
              <p className="text-sm">
                25th years ago Phaung Daw Oo monastic education school was
                established by the two brothers, Ven Nayaka and Ven Jotika.
              </p>
              <div className="flex flex-row gap-5 text-2xl mt-5">
                <a href="#" aria-label="Facebook" className="text-yellow-300 hover:text-white transition-colors">
                  <FaFacebook />
                </a>
                <a href="#" aria-label="Twitter" className="text-yellow-300 hover:text-white transition-colors">
                  <FaTwitter />
                </a>
                <a href="#" aria-label="YouTube" className="text-yellow-300 hover:text-white transition-colors">
                  <FaYoutube />
                </a>
                <a href="#" aria-label="Telegram" className="text-yellow-300 hover:text-white transition-colors">
                  <FaTelegram />
                </a>
              </div>
            <section aria-labelledby="footer-subscribe-heading" className="mt-6">
              <h2 id="footer-subscribe-heading" className="mb-3 text-xl font-semibold">Stay Informed</h2>
              <form onSubmit={handleSubscribe} className="w-full">
                <label htmlFor="footer-subscription-email" className="sr-only">
                  Email address
                </label>
                <div className="flex min-h-11 w-full min-w-0 overflow-hidden rounded-md border border-green-200 bg-white focus-within:ring-2 focus-within:ring-yellow-300 focus-within:ring-offset-2 focus-within:ring-offset-green-900">
                  <input
                    id="footer-subscription-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (subscriptionState.status !== "idle") {
                        setSubscriptionState({ status: "idle", message: "" });
                      }
                    }}
                    placeholder="Email address"
                    aria-describedby="footer-subscription-message"
                    className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-0"
                  />
                  <button
                    type="submit"
                    disabled={subscriptionState.status === "loading"}
                    className="shrink-0 bg-yellow-400 px-3 text-xs font-semibold text-green-950 transition-colors hover:bg-yellow-300 focus:outline-none disabled:cursor-wait disabled:opacity-70 sm:px-4 sm:text-sm"
                  >
                    {subscriptionState.status === "loading" ? "Sending..." : "Subscribe"}
                  </button>
                </div>
                <p
                  id="footer-subscription-message"
                  role={subscriptionState.status === "error" ? "alert" : "status"}
                  aria-atomic="true"
                  className={`mt-2 text-xs leading-5 ${subscriptionState.status === "error" ? "text-yellow-200" : "text-white"}`}
                >
                  {subscriptionState.message}
                </p>
              </form>
            </section>
            </div>
            <div>
              <h2 className="text-2xl">Useful Links</h2>
              <ul className="text-sm">
                <li className="list-item">
                  <Link to="/">Home</Link>
                </li>
                <li className="list-item">
                  <Link to="/about-us">About Us</Link>
                </li>
                <li className="list-item">
                  <Link to="/courses">Courses</Link>
                </li>
                <li className="list-item">
                  <Link to="/campus">Campus</Link>
                </li>
                <li className="list-item">
                  <Link to="/faculties">Faculties</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-2xl">Popular Courses</h2>
              <ul className="text-sm">
                <li className="list-item">
                  <Link to="/courses/master-of-arts-in-social-entrepreneurship">
                    Social Entrepreneurship
                  </Link>
                </li>
                <li className="list-item">
                  <Link to="/courses/bachelor-of-arts-in-business-management">
                    Business Administration
                  </Link>
                </li>
                <li className="list-item">
                  <Link to="/courses/bachelor-of-science-in-information-technology">
                    Information Technology
                  </Link>
                </li>
                <li className="list-item">
                  <Link to="/courses/bachelor-of-arts-in-social-sciences">
                    Social Science
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-2xl">Contact Info</h2>
              <div className="grid grid-rows gap-1">
                <div className="flex flex-row items">
                  <div>
                    <FaMapMarkerAlt className="text-3xl text-green-900 bg-yellow-400 rounded-full p-2" />
                  </div>
                  <div className="px-3 w-full font-regular">
                    <strong>Address</strong>
                    <br />
                    <p className="text-sm">
                      Dawnabwar Block, Nanshae Aungmyaetharzan Tsp, Mandalay,
                      Myanmar
                    </p>
                  </div>
                </div>
                <div className="flex flex-row items">
                  <div>
                    <FaPhoneAlt className="text-3xl text-green-900 bg-yellow-400 rounded-full p-2" />
                  </div>
                  <div className="flex flex-col px-3 w-full font-regular">
                    <strong>Phone</strong>
                    <a href="tel:+959767119812">
                      <p className="text-sm">+959 767 1198 12</p>
                    </a>
                  </div>
                </div>
                <div className="flex flex-row items">
                  <div>
                    <FaEnvelope className="text-3xl text-green-900 bg-yellow-400 rounded-full p-2" />
                  </div>
                  <div className="flex flex-col px-3 w-full font-regular">
                    <strong>Email</strong>
                    <a href="mailto:piu.edu2014@gmail.com">
                      <p className="text-sm">piu.edu2014@gmail.com</p>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        <div className="mt-5 border-t border-green-600 pt-4 text-center text-sm sm:flex sm:flex-row sm:items-center sm:justify-between sm:text-left">
            <div>
              <p>
                Copyright &copy; {new Date().getFullYear()}, All Rights Reserved
              </p>
            </div>
            <div>
            <p>Developed by PIU-Webdeveloper Team</p>
            </div>
          </div>
        </div>
      </div>
    </footer>;
}
