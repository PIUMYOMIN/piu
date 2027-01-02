import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import LoadingSpinner from "../../components/user/LoadingSpinner";
import { v1, toStorageUrl } from "../../utils/api";
import { stripHtml, truncateText, useSeo } from "../../seo";

export default function TeamProfile() {
  const { slug } = useParams();
  const [teamProfileDetails, setTeamProfileDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(
    () => {
      const fetchTeamProfile = async () => {
        try {
          const data = await v1.getTeamMember(slug);
          setTeamProfileDetails(data);
          setLoading(false);
        } catch (error) {
          console.error("Error fetching team profile:", error);
          setLoading(false);
        }
      };
      fetchTeamProfile();
    },
    [slug]
  );

  useSeo(
    teamProfileDetails
      ? {
          title: teamProfileDetails.name || "Team Profile",
          description: truncateText(
            stripHtml(teamProfileDetails.description || teamProfileDetails.position?.name || "Meet the PIU team."),
            160
          ),
          canonicalPath: `/faculties/${slug}`,
          image: toStorageUrl(teamProfileDetails.profile) || teamProfileDetails.profile,
          type: "profile",
          structuredData: {
            "@context": "https://schema.org",
            "@type": "Person",
            name: teamProfileDetails.name,
            description: stripHtml(teamProfileDetails.description || teamProfileDetails.position?.name || ""),
            jobTitle: teamProfileDetails.position?.name,
            image: toStorageUrl(teamProfileDetails.profile) || teamProfileDetails.profile,
            worksFor: { "@id": "https://www.piueducation.org/#organization" },
            url: `https://www.piueducation.org/faculties/${slug}`,
          },
        }
      : {
          title: "Team Profile",
          description: "Meet PIU leadership and academic team members.",
          canonicalPath: `/faculties/${slug}`,
        }
  );

  if (loading || !teamProfileDetails) {
    return <LoadingSpinner />;
  }

  return <div className="max-w-7xl mx-auto">
      <div className="lg:flex py-10" key="">
        <div className="lg:w-1/2 lg:px-0 px-2">
          <img
            src={toStorageUrl(teamProfileDetails.profile)}
            alt=""
            className="w-96"
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            onError={(e) => {
              e.currentTarget.src = "https://via.placeholder.com/384x384?text=PIU";
            }}
          />
          <div className="w-96 text-center">
            <div className="text-xl text-slate-600">
              {teamProfileDetails.name}
            </div>
            <div>
              {teamProfileDetails.position.name}
            </div>
          </div>
        </div>
        <div className="lg:w-3/4 lg:px-0 px-2">
          <div>
            <div dangerouslySetInnerHTML={{ __html: teamProfileDetails.description }} />
          </div>
        </div>
      </div>
    </div>;
}
