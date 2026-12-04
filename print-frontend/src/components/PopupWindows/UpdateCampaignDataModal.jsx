import axios from "axios";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { IoClose } from "react-icons/io5";
import { useSelector } from "react-redux";

const UpdateCampaignDataModal = ({
  isOpen,
  onClose,
  getAllCampaignData,
  selected,
}) => {
  const modalRef = useRef();
  const apiUrl = import.meta.env.VITE_API_URL;
  const user = useSelector((state) => state?.user?.currentUser);

  const [formData, setFormData] = useState({
    cd_title: "",
    cd_size: "",
    cd_location: "",
    cd_date_of_display: "",
    cd_remark: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selected) {
      setFormData({
        cd_title: selected?.cd_title,
        cd_size: selected?.cd_size,
        cd_location: selected?.cd_location,
        cd_date_of_display: selected?.cd_date_of_display,
        cd_remark: selected?.cd_remark,
      });
    }
  }, [selected]);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // CLOSE MODAL
  const handleClose = () => {
    if (loading) return;
    onClose();
  };

  // SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      const response = await axios.put(
        `${apiUrl}/api/campaign/update-campaign/${selected?.cd_id}`,
        formData,
      );

      if (response.data.success) {
        toast.success(response.data.message);
        await getAllCampaignData();

        onClose();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update campaign.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div
          ref={modalRef}
          className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
        >
          {/* Header */}
          <div className="mb-5 flex items-center justify-between border-b pb-4">
            <h2 className="text-xl font-semibold text-blue-800">
              Update Campaign Data
            </h2>
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="text-gray-500 transition hover:text-red-500 disabled:opacity-50"
            >
              <IoClose className="text-2xl" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Title */}
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Title *
                </label>
                <input
                  type="text"
                  name="cd_title"
                  value={formData.cd_title}
                  onChange={handleChange}
                  placeholder="Enter title"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              {/* Size */}
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Size *
                </label>
                <input
                  type="text"
                  name="cd_size"
                  value={formData.cd_size}
                  onChange={handleChange}
                  placeholder="Enter size"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              {/* Location */}
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Location *
                </label>
                <input
                  type="text"
                  name="cd_location"
                  value={formData.cd_location}
                  onChange={handleChange}
                  placeholder="Enter location"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              {/* Date of Display */}
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Date of Display *
                </label>
                <input
                  type="date"
                  name="cd_date_of_display"
                  value={formData.cd_date_of_display}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              {/* Remark */}
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Remark
                </label>
                <textarea
                  name="cd_remark"
                  value={formData.cd_remark}
                  onChange={handleChange}
                  placeholder="Enter remark"
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className={`rounded-lg px-6 py-2.5 text-white ${
                  loading ? "bg-gray-500" : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {loading ? "Saving..." : "Update"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default UpdateCampaignDataModal;
