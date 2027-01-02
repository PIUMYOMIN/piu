import React, { useEffect, useMemo, useState } from "react";
import AddSeminar from "./AddSeminar";
import ManagementFilters from "../../components/admin/ManagementFilters";
import { useConfirmDelete } from "../../contexts/ConfirmContext";
import { toStorageUrl, v2 } from "../../utils/api";

function SeminarList() {
  const confirmDeleteAction = useConfirmDelete();
  const [seminars, setSeminars] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const [editData, setEditData] = useState(null);
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");

  useEffect(() => {
    let isMounted = true;

    async function loadSeminars() {
      setIsLoading(true);
      setLoadError("");

      try {
        const data = await v2.getSeminars();
        if (isMounted) setSeminars(Array.isArray(data) ? data : []);
      } catch (error) {
        if (isMounted) {
          setLoadError(error.response?.data?.message || "Could not load seminars. Please try again.");
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadSeminars();
    return () => {
      isMounted = false;
    };
  }, []);

  const locationOptions = useMemo(() => {
    const locations = [...new Set(seminars.map((s) => s.location).filter(Boolean))];
    return [
      { value: "all", label: "All Locations" },
      ...locations.map((loc) => ({ value: loc, label: loc })),
    ];
  }, [seminars]);

  const filteredSeminars = useMemo(() => {
    const q = search.trim().toLowerCase();
    return seminars.filter((seminar) => {
      const matchesSearch =
        !q ||
        String(seminar.name || "").toLowerCase().includes(q) ||
        String(seminar.location || "").toLowerCase().includes(q) ||
        String(seminar.city || "").toLowerCase().includes(q);
      const matchesLocation =
        locationFilter === "all" || seminar.location === locationFilter;
      return matchesSearch && matchesLocation;
    });
  }, [seminars, search, locationFilter]);

  const resetFilters = () => {
    setSearch("");
    setLocationFilter("all");
  };

  const handleDelete = async (seminar) => {
    const ok = await confirmDeleteAction({ itemName: seminar?.name, itemType: "seminar" });
    if (!ok) return;
    setActionError("");
    setDeletingId(seminar.id);
    try {
      await v2.deleteSeminar(seminar.id);
      setSeminars((current) => current.filter((item) => item.id !== seminar.id));
      if (editData?.id === seminar.id) setEditData(null);
    } catch (error) {
      setActionError(error.response?.data?.message || "Could not delete the seminar. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaved = (seminar) => {
    setSeminars((current) => current.map((item) => item.id === seminar.id ? seminar : item));
    setEditData(null);
  };

  const handleEdit = (seminar) => {
    setEditData(seminar);
  };

  return (
    <div className="p-6 bg-white rounded shadow">
      <h2
        className="text-lg font-bold text-white p-4 rounded-t mb-4"
        style={{ backgroundColor: "#002147" }}
      >
        All Seminars
      </h2>

      <ManagementFilters
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search seminars..."
        filters={[
          {
            key: "location",
            value: locationFilter,
            onChange: setLocationFilter,
            options: locationOptions,
          },
        ]}
        onReset={resetFilters}
        summary={`Showing ${filteredSeminars.length} of ${seminars.length} seminars`}
      />

      {actionError && <p role="alert" className="mb-4 text-sm text-red-700">{actionError}</p>}

      <div className="overflow-x-auto">
      <table className="min-w-full border">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">#</th>
            <th className="border p-2">Image</th>
            <th className="border p-2">Name</th>
            <th className="border p-2">Start</th>
            <th className="border p-2">Date</th>
            <th className="border p-2">Location</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td colSpan="7" className="border p-4 text-center text-gray-500" role="status">
                Loading seminars…
              </td>
            </tr>
          ) : loadError ? (
            <tr>
              <td colSpan="7" className="border p-4 text-center text-red-700" role="alert">
                {loadError}
              </td>
            </tr>
          ) : filteredSeminars.length === 0 ? (
            <tr>
              <td colSpan="7" className="border p-4 text-center text-gray-500">
                {seminars.length === 0 ? "No seminars have been added yet." : "No seminars match your filters."}
              </td>
            </tr>
          ) : (
            filteredSeminars.map((seminar) => (
              <tr key={seminar.id}>
                <td className="border p-2">{seminar.id}</td>
                <td className="border p-2">
                  <img
                    src={seminar.image ? toStorageUrl(seminar.image) : undefined}
                    alt={seminar.name}
                    className="w-16 h-16 object-cover"
                  />
                </td>
                <td className="border p-2">{seminar.name}</td>
                <td className="border p-2">{seminar.start_time || seminar.startTime}</td>
                <td className="border p-2">{seminar.date}</td>
                <td className="border p-2">{seminar.location}</td>
                <td className="border p-2 space-x-2">
                  <button
                    className="bg-blue-600 text-white px-3 py-1 rounded"
                    onClick={() => handleEdit(seminar)}
                    disabled={deletingId === seminar.id}
                  >
                    Edit
                  </button>
                  <button
                    className="bg-red-600 text-white px-3 py-1 rounded"
                    onClick={() => handleDelete(seminar)}
                    disabled={deletingId === seminar.id}
                  >
                    {deletingId === seminar.id ? "Deleting…" : "Delete"}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      </div>

      {editData && (
        <div className="mt-6">
          <AddSeminar editData={editData} onSaved={handleSaved} />
        </div>
      )}
    </div>
  );
}

export default SeminarList;
