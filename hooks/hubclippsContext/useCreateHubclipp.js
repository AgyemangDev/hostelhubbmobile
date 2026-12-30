// hooks/hubclippsContext/useCreateHubclipp.js
import { useState, useContext } from "react";
import { UserContext } from "../../context/UserContext";
import { CLIP_POST_URL } from "../../services/hubclipsMarket";

export const useCreateHubclipp = () => {
  const { user } = useContext(UserContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const create = async (payload) => {
    if (!user) {
      setError("User not authenticated");
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const token = await user.getIdToken(false);

      // Create FormData for file upload
      const formData = new FormData();

      // Add video file
      if (payload.video_url) {
        const videoUri = payload.video_url;
        const videoName = videoUri.split('/').pop();
        
        const videoFile = {
          uri: videoUri,
          name: videoName,
          type: 'video/mp4',
        };
        formData.append('video', videoFile);
      }

      // Add front image file
      if (payload.front_image_url) {
        const imageUri = payload.front_image_url;
        const imageName = imageUri.split('/').pop();
        
        const imageFile = {
          uri: imageUri,
          name: imageName,
          type: 'image/jpeg',
        };
        formData.append('front_image', imageFile);
      }

      // Add all other text fields
      formData.append('poster_type', payload.poster_kind || payload.poster_type);
      formData.append('poster_kind', payload.poster_kind || 'student');
      formData.append('hostel_price', String(payload.price));
      if (payload.poster_kind === 'agent') formData.append('agent_profit', String(payload.agent_profit || 0));
      if (payload.place_id) formData.append('place_id', payload.place_id);
      if (payload.contact_role) formData.append('contact_role', payload.contact_role);
      if (payload.poster_kind === 'agent' && payload.payout?.account_number) {
        formData.append('payout', JSON.stringify(payload.payout));
      }
      formData.append('hostel_name', payload.hostel_name);
      formData.append('category', payload.category);
      formData.append('room_type', payload.room_type);
      formData.append('price', payload.price.toString());
      formData.append('manager_or_porter_name', payload.manager_or_porter_name || '');
      formData.append('manager_or_porter_contact', payload.manager_or_porter_contact || '');
      formData.append('location', payload.location);
      formData.append('latitude', payload.latitude?.toString() || '0');
      formData.append('longitude', payload.longitude?.toString() || '0');
      formData.append('institution', payload.institution);
      formData.append('amenities', JSON.stringify(payload.amenities || []));
      formData.append('description', payload.description || '');

      const res = await fetch(CLIP_POST_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          // DO NOT set Content-Type - let fetch handle it for FormData
        },
        body: formData,
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to create hubclipp");
      return json.clip;
    } catch (err) {
      // Re-thrown so the screen can show the server's reason (e.g. missing payout details).
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { create, loading, error };
};