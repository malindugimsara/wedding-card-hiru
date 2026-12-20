// src/components/RSVPViewerList.tsx
import React, { useEffect, useState } from "react";
import { supabase } from "../../supabase";

interface RSVP {
  id: string | number;
  name: string;
  attendance: string;
  guests: number;
  message?: string | null;
}

interface GalleryImage {
  id: string;
  image_url: string;
  storage_path: string;
  created_at: string;
}

export default function RSVPViewerList() {
  const [activeTab, setActiveTab] = useState<"rsvp" | "gallery">("rsvp");

  // --- RSVP States ---
  const [rsvps, setRsvps] = useState<RSVP[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterAttendance, setFilterAttendance] = useState("All");

  // --- Gallery States ---
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [showGallery, setShowGallery] = useState<boolean>(true);
  const [uploading, setUploading] = useState<boolean>(false);
  const [toggling, setToggling] = useState<boolean>(false);

  useEffect(() => {
    fetchRSVPs();
    fetchGalleryData();
  }, []);

  const fetchRSVPs = async () => {
    try {
      const { data, error } = await supabase
        .from("rsvps")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRsvps(data as RSVP[]);
    } catch (error: any) {
      console.error("Error fetching RSVPs:", error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchGalleryData = async () => {
    try {
      const [imagesRes, settingsRes] = await Promise.all([
        supabase
          .from("gallery_images")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("site_settings")
          .select("show_gallery")
          .eq("id", "main")
          .single(),
      ]);

      if (imagesRes.data) setGalleryImages(imagesRes.data as GalleryImage[]);
      if (settingsRes.data) setShowGallery(settingsRes.data.show_gallery);
    } catch (error: any) {
      console.error("Error fetching gallery:", error.message);
    }
  };

  // --- Toggle Gallery ON / OFF ---
  const handleToggleGallery = async () => {
    setToggling(true);
    const nextValue = !showGallery;
    try {
      const { error } = await supabase
        .from("site_settings")
        .upsert({ id: "main", show_gallery: nextValue });

      if (error) throw error;
      setShowGallery(nextValue);
    } catch (error: any) {
      alert("Setting update failed: " + error.message);
    } finally {
      setToggling(false);
    }
  };

  // --- Upload Multiple Images ---
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}.${fileExt}`;
        const storagePath = `uploads/${fileName}`;

        // 1. Upload to Supabase Storage
        const { error: uploadError } = await supabase.storage
          .from("wedding-gallery")
          .upload(storagePath, file, { cacheControl: "3600", upsert: false });

        if (uploadError) throw uploadError;

        // 2. Get Public URL
        const { data: urlData } = supabase.storage
          .from("wedding-gallery")
          .getPublicUrl(storagePath);

        // 3. Save to Database
        const { error: dbError } = await supabase
          .from("gallery_images")
          .insert({
            image_url: urlData.publicUrl,
            storage_path: storagePath,
          });

        if (dbError) throw dbError;
      }

      await fetchGalleryData();
    } catch (error: any) {
      alert("Upload error: " + error.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  // --- Delete Image ---
  const handleDeleteImage = async (img: GalleryImage) => {
    if (!window.confirm("මේ photo එක delete කරන්නද?")) return;

    try {
      await supabase.storage.from("wedding-gallery").remove([img.storage_path]);
      const { error } = await supabase
        .from("gallery_images")
        .delete()
        .eq("id", img.id);

      if (error) throw error;
      setGalleryImages((prev) => prev.filter((item) => item.id !== img.id));
    } catch (error: any) {
      alert("Delete error: " + error.message);
    }
  };

  // --- RSVP Filtering & Stats ---
  const filteredRsvps = rsvps.filter((rsvp) => {
    const matchesSearch = rsvp.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesFilter =
      filterAttendance === "All" || rsvp.attendance === filterAttendance;
    return matchesSearch && matchesFilter;
  });

  const totalAttendingRsvps = rsvps.filter(
    (r) => r.attendance === "Yes" || r.attendance.includes("Yes")
  );
  const totalGuestsComing = totalAttendingRsvps.reduce(
    (sum, r) => sum + (Number(r.guests) || 0),
    0
  );
  const totalNotComing = rsvps.filter(
    (r) => r.attendance === "No" || r.attendance.includes("No")
  ).length;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 font-sans font-bold text-gray-700">
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 mt-6 space-y-6 font-sans tracking-normal">
      {/* TOP NAVIGATION TABS */}
      <div className="flex flex-wrap gap-3 border-b border-gray-200 pb-4">
        <button
          onClick={() => setActiveTab("rsvp")}
          className={`px-5 py-2.5 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
            activeTab === "rsvp"
              ? "bg-blue-600 text-white shadow-md"
              : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          Guest List ({rsvps.length})
        </button>

        <button
          onClick={() => setActiveTab("gallery")}
          className={`px-5 py-2.5 rounded-lg font-semibold text-sm transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === "gallery"
              ? "bg-amber-600 text-white shadow-md"
              : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          Gallery Manager ({galleryImages.length})
          <span
            className={`px-2 py-0.5 text-[10px] rounded-full uppercase font-bold ${
              showGallery
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {showGallery ? "ON" : "OFF"}
          </span>
        </button>
      </div>

      {/* ================= TAB 1: RSVP GUEST LIST ================= */}
      {activeTab === "rsvp" && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
              <p className="text-sm text-gray-500 uppercase font-semibold tracking-wide">
                Total Submissions
              </p>
              <p className="text-3xl font-bold text-gray-800 mt-1">
                {rsvps.length}
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-500">
              <p className="text-sm text-gray-500 uppercase font-semibold tracking-wide">
                Total Guests Attending
              </p>
              <p className="text-3xl font-bold text-green-600 mt-1">
                {totalGuestsComing}
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-yellow-500">
              <p className="text-sm text-gray-500 uppercase font-semibold tracking-wide">
                Attending (Families)
              </p>
              <p className="text-3xl font-bold text-yellow-600 mt-1">
                {totalAttendingRsvps.length}
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-red-500">
              <p className="text-sm text-gray-500 uppercase font-semibold tracking-wide">
                Not Attending
              </p>
              <p className="text-3xl font-bold text-red-600 mt-1">
                {totalNotComing}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-6 bg-gray-50 border-b flex flex-col md:flex-row justify-between gap-4 items-center">
              <h2 className="text-2xl font-bold text-gray-800">
                Guest List Viewer
              </h2>

              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <input
                  type="text"
                  placeholder="Search names..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-700 bg-white"
                />
                <select
                  value={filterAttendance}
                  onChange={(e) => setFilterAttendance(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-gray-700 font-medium"
                >
                  <option value="All">All Status</option>
                  <option value="Yes">Attending (Yes)</option>
                  <option value="No">Not Attending (No)</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full table-auto text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100 text-gray-600 text-xs sm:text-sm uppercase tracking-wider">
                    <th className="p-4 border-b font-semibold">Name (නම)</th>
                    <th className="p-4 border-b font-semibold">
                      Status (පැමිණීම)
                    </th>
                    <th className="p-4 border-b font-semibold">
                      Guests (ගණන)
                    </th>
                    <th className="p-4 border-b font-semibold">
                      Message (පණිවිඩය)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredRsvps.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="p-8 text-center text-gray-500 text-base"
                      >
                        No RSVPs found.
                      </td>
                    </tr>
                  ) : (
                    filteredRsvps.map((rsvp) => (
                      <tr
                        key={rsvp.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="p-4 font-medium text-gray-800 text-base">
                          {rsvp.name}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wide ${
                              rsvp.attendance.includes("Yes")
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {rsvp.attendance}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="font-semibold text-gray-700 text-base">
                            {rsvp.guests}
                          </span>
                        </td>
                        <td
                          className="p-4 text-gray-600 text-sm max-w-md truncate leading-relaxed"
                          title={rsvp.message || ""}
                        >
                          {rsvp.message || (
                            <span className="text-gray-400 italic">
                              No message
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ================= TAB 2: GALLERY MANAGER ================= */}
      {activeTab === "gallery" && (
        <div className="space-y-6">
          {/* Gallery ON/OFF Switch Card */}
          <div className="bg-white p-6 rounded-xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-gray-100">
            <div>
              <h2 className="text-xl font-bold text-gray-800">
                Gallery Section Visibility
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Website එකේ Gallery section එක පෙන්වන්නද නැද්ද කියලා මෙතනින්
                පාලනය කරන්න.
              </p>
            </div>

            <button
              onClick={handleToggleGallery}
              disabled={toggling}
              className={`relative inline-flex h-9 w-20 items-center rounded-full transition-colors cursor-pointer ${
                showGallery ? "bg-green-500" : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-7 w-7 transform rounded-full bg-white shadow transition-transform ${
                  showGallery ? "translate-x-12" : "translate-x-1"
                }`}
              />
              <span className="sr-only">Toggle Gallery</span>
            </button>
          </div>

          {/* Upload & Images Grid Card */}
          <div className="bg-white p-6 rounded-xl shadow-lg space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800">
                  Uploaded Photos ({galleryImages.length})
                </h3>
                <p className="text-xs text-gray-500">
                  එකවර photos කිහිපයක් select කරලා upload කරන්න පුළුවන්.
                </p>
              </div>

              <label className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm cursor-pointer shadow transition-colors">
                {uploading ? "Uploading..." : "+ Upload Photos"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            {galleryImages.length === 0 ? (
              <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                තවම photos upload කරලා නැහැ. ඉහළ "+ Upload Photos" button එක
                click කරන්න.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {galleryImages.map((img) => (
                  <div
                    key={img.id}
                    className="relative group rounded-xl overflow-hidden border border-gray-200 aspect-[3/4] bg-gray-100 shadow-sm"
                  >
                    <img
                      src={img.image_url}
                      alt="Gallery"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => handleDeleteImage(img)}
                      className="absolute top-2 right-2 bg-red-600/90 hover:bg-red-700 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}