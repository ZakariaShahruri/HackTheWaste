import { Camera, Images } from "lucide-react";
import type { ChangeEvent } from "react";
import type { LocalPhoto } from "../../hooks/useLocalPhoto";
import "./PhotoPicker.css";

interface Props {
  photo: LocalPhoto | null;
  onPick: (file: File) => void;
}

/** A large tap target that opens the camera on a phone and the file picker on a computer. */
export function PhotoPicker({ photo, onPick }: Props) {
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    // Cancelling the camera leaves the photo that was already picked.
    const file = e.target.files?.[0];
    if (file) onPick(file);
  };

  return (
    <>
      <label className={`photo-drop${photo ? " has-photo" : ""}`}>
        <input type="file" name="photo" accept="image/*" capture="environment" onChange={pick} />
        {photo && <img src={photo.url} alt="The photo you picked" />}
        <span className="photo-drop-cta">
          <Camera size={20} aria-hidden />
          {photo ? "Change photo" : "Add a photo"}
        </span>
      </label>
      {/* `capture` goes straight to the camera, so a photo taken earlier needs its own way in. */}
      <label className="photo-library">
        <input type="file" name="library-photo" accept="image/*" onChange={pick} />
        <Images size={18} aria-hidden />
        Choose one from your photos
      </label>
    </>
  );
}
