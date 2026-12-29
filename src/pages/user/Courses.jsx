import React, { useMemo, useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import LoadingSpinner from "../../components/user/LoadingSpinner";
import { v2, toStorageUrl } from "../../utils/api";

export default function Course() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, lastPage: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const category = searchParams.get("category");

  useEffect(() => {
    let cancelled = false;
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await v2.getCoursesPage({
          page,
          ...(category ? { course_category_id: category } : {}),
        });
        if (cancelled) return;
        const data = Array.isArray(response?.data) ? response.data : [];

        // If API already returns full URLs, use them directly
        // If not, construct the URL properly
        const processedCourses = data.map(course => ({
          ...course,
          image: course.image_thumbnail || course.image_url || toStorageUrl(course.image) || course.image,
          // Ensure category exists
          category: course.category || course.course_category || null
        }));

        // Filter only active courses if your API returns is_active field
        const activeCourses = processedCourses.filter(course =>
          course.is_active === true || course.is_active === 1 || course.is_active === undefined
        );

        setCourses(activeCourses);
        setPagination({
          currentPage: response.current_page || page,
          lastPage: response.last_page || 1,
          total: response.total || activeCourses.length,
        });
      } catch (error) {
        if (cancelled) return;
        console.error("Error fetching courses:", error);
        setError("Unable to load courses. Please try again later.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchCourses();
    return () => {
      cancelled = true;
    };
  }, [page, category]);

  function getColorClass(categoryId) {
    if (!categoryId) return "bg-gray-400 rounded-full px-2 text-white text-sm";

    switch (categoryId) {
      case 1:
        return "bg-red-400 rounded-full px-2 text-white text-sm";
      case 2:
        return "bg-green-400 rounded-full px-2 text-white text-sm";
      case 3:
        return "bg-orange-400 rounded-full px-2 text-white text-sm";
      case 4:
        return "bg-slate-400 rounded-full px-2 text-white text-sm";
      default:
        return "bg-blue-400 rounded-full px-2 text-white text-sm";
    }
  }

  // Helper function to get category name
  const getCategoryName = (course) => {
    if (course.category && course.category.name) {
      return course.category.name;
    }
    if (course.course_category_id) {
      // Map IDs to names if category object not available
      const categoryMap = {
        1: "Certificate",
        2: "Master",
        3: "Bachelor",
        4: "Diploma",
        5: "PhD"
      };
      return categoryMap[course.course_category_id] || "Other";
    }
    return "No Category";
  };

  // Helper function to get category ID
  const getCategoryId = (course) => {
    if (course.category && course.category.id) {
      return course.category.id;
    }
    return course.course_category_id;
  };

  const filteredCourses = useMemo(() => {
    return courses;
  }, [courses]);

  const goToPage = (nextPage) => {
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);
      params.set("page", String(nextPage));
      return params;
    });
  };

  if (loading) {
    return (
      <div className="w-full bg-primary-background px-2 min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-primary-background px-2">
        <div className="max-w-7xl mx-auto">
          <div className="text-center bg-red-100 py-9">
            <div className="text-3xl font-oswald text-red-600">
              Error Loading Courses
            </div>
            <p className="font-nato text-red-500 mt-2">
              {error}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (filteredCourses.length === 0) {
    return (
      <div className="w-full bg-primary-background px-2">
        <div className="max-w-7xl mx-auto">
          <div className="text-center bg-yellow-100 py-9">
            <div className="text-3xl font-oswald text-yellow-600">
              No Courses Available
            </div>
            <p className="font-nato text-yellow-500 mt-2">
              {searchParams.get("category")
                ? "No courses found for this program type."
                : "Check back later for available courses."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-primary-background px-2">
      <div className="max-w-7xl mx-auto">
        <div className="text-center bg-green-300 py-9">
          <div className="text-3xl font-oswald">
            All Courses
          </div>
          <p className="font-nato">
            Choose the Course That Aligns with Your Goals!
          </p>
          <div className="mt-2 text-sm text-gray-600">
            Showing {filteredCourses.length} of {pagination.total} courses
          </div>
        </div>
        <div className="grid lg:grid-cols-4 grid-cols-2 gap-4 mt-10">
          {filteredCourses.map((course, index) => {
            return (
              <Link
                to={`/courses/${course.slug || course.id}`}
                className="flex flex-col overflow-hidden bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                data-aos="fade-up"
                data-aos-delay={index % 4 * 100}
                key={course.id || index}
              >
                <div className="relative overflow-hidden">
                  <img
                    src={
                      course.image ||
                      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
                    }
                    alt={course.title}
                    className="object-cover w-full h-48 hover:scale-105 transition-transform duration-500 ease-in-out"
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80";
                    }}
                  />
                  {/* Status Badge */}
                  {course.is_active === false && (
                    <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold">
                      Coming Soon
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex flex-row justify-between items-center mb-2">
                    <span
                      className={getColorClass(getCategoryId(course))}
                    >
                      {getCategoryName(course)}
                    </span>
                    <small className="hidden sm:inline lg:text-normal text-sm font-montserrat font-regular">
                      {course.duration || "N/A"}
                    </small>
                  </div>

                  <div className="lg:text-xl block hover:underline my-2 transition duration-300 ease-in-out hover:text-orange-400 font-medium text-gray-800">
                    {course.title}
                  </div>

                  {/* Additional Info (Optional) */}
                  {course.ic_name && (
                    <div className="text-sm text-gray-600 mt-2 truncate">
                      Instructor: {course.ic_name}
                    </div>
                  )}

                  {course.start_date && (
                    <div className="text-xs text-gray-500 mt-1">
                      Starts: {new Date(course.start_date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short'
                      })}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
        {pagination.lastPage > 1 && (
          <nav className="flex items-center justify-center gap-3 py-10" aria-label="Course pages">
            <button type="button" disabled={page <= 1} onClick={() => goToPage(page - 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">Previous</button>
            <span className="text-sm text-gray-600">Page {pagination.currentPage} of {pagination.lastPage}</span>
            <button type="button" disabled={page >= pagination.lastPage} onClick={() => goToPage(page + 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">Next</button>
          </nav>
        )}
      </div>
    </div>
  );
}
