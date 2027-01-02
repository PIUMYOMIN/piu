import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { v2 } from "../../utils/api";

function AddSeminar({ editData, onSaved }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const seminarId = editData?.id || id;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(Boolean(id) && !editData);
  const [submitMessage, setSubmitMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    seat: "",
    city: "",
    country: "",
    image: null,
  });

  useEffect(() => {
    if (!seminarId) return;
    let isMounted = true;

    async function loadSeminar() {
      setIsLoading(true);
      setSubmitMessage("");
      try {
        const seminar = editData || await v2.getSeminar(seminarId);
        if (isMounted) {
          setForm({
            name: seminar.name || "",
            description: seminar.description || "",
            date: String(seminar.date || "").slice(0, 10),
            startTime: String(seminar.start_time || seminar.startTime || "").slice(0, 5),
            endTime: String(seminar.end_time || seminar.endTime || "").slice(0, 5),
            location: seminar.location || "",
            seat: String(seminar.seat || ""),
            city: seminar.city || "",
            country: seminar.country || "",
            image: null,
          });
        }
      } catch (error) {
        if (isMounted) setSubmitMessage(error.response?.data?.message || "Could not load the seminar.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadSeminar();
    return () => {
      isMounted = false;
    };
  }, [editData, seminarId]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((current) => ({ ...current, [name]: files ? files[0] : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsSubmitting(true);
    setSubmitMessage("");
    const data = new FormData();
    data.append("name", form.name);
    data.append("description", form.description);
    data.append("date", form.date);
    data.append("start_time", form.startTime || "00:00");
    data.append("end_time", form.endTime || "00:00");
    data.append("location", form.location);
    data.append("seat", form.seat || "1");
    data.append("city", form.city);
    data.append("country", form.country);
    if (form.image instanceof File) data.append("image", form.image);

    try {
      const response = seminarId
        ? await v2.updateSeminar(seminarId, data)
        : await v2.createSeminar(data);
      if (onSaved && response.data) {
        onSaved(response.data);
      } else {
        navigate("/piu/admin/seminars");
      }
    } catch (error) {
      setSubmitMessage(error.response?.data?.message || "Could not save the seminar. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded shadow">
      <h2
        className="text-lg font-bold text-white p-4 rounded-t"
        style={{ backgroundColor: "#002147" }}
      >
        {seminarId ? "Edit Seminar" : "Add Seminar"}
      </h2>

      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {submitMessage && <p role="alert" className="text-sm text-red-700">{submitMessage}</p>}
        <input
          type="text"
          name="name"
          placeholder="Seminar Name"
          required
          value={form.name}
          onChange={handleChange}
          className="border p-2 w-full"
        />

        <textarea
          name="description"
          placeholder="Description"
          required
          value={form.description}
          onChange={handleChange}
          className="border p-2 w-full"
        ></textarea>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Seminar Date
          </label>
          <input
            type="date"
            name="date"
            required
            value={form.date}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </div>

        {/* Start Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Time
          </label>
          <input
            type="time"
            name="startTime"
            required
            value={form.startTime}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </div>

        {/* End Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Time
          </label>
          <input
            type="time"
            name="endTime"
            required
            value={form.endTime}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </div>

        <input
          type="text"
          name="location"
          placeholder="Location"
          required
          value={form.location}
          onChange={handleChange}
          className="border p-2 w-full"
        />

        <input
          type="number"
          name="seat"
          placeholder="Seat Capacity"
          min="1"
          required
          value={form.seat}
          onChange={handleChange}
          className="border p-2 w-full"
        />

        <input
          type="text"
          name="city"
          placeholder="City"
          required
          value={form.city}
          onChange={handleChange}
          className="border p-2 w-full"
        />

        <input
          type="text"
          name="country"
          placeholder="Country"
          required
          value={form.country}
          onChange={handleChange}
          className="border p-2 w-full"
        />

        <input
          type="file"
          name="image"
          accept="image/png, image/jpeg"
          onChange={handleChange}
          className="border p-2 w-full"
        />

        <button
          type="submit"
          disabled={isSubmitting || isLoading}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          {isSubmitting ? "Saving…" : seminarId ? "Update Seminar" : "Add Seminar"}
        </button>
      </form>
    </div>
  );
}

export default AddSeminar;
