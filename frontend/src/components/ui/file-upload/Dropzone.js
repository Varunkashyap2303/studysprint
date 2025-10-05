// Example adapted from Mantine Dropzone demo
// Source: https://mantine.dev/x/dropzone/
// License: MIT
// import { Group, Text } from "@mantine/core";
// import { IconUpload, IconPhoto, IconX } from "@tabler/icons-react";
// import { Dropzone, IMAGE_MIME_TYPE } from "@mantine/dropzone";

// export function DropzoneSection(props) {
//   return (
//     <Dropzone
//       onDrop={(files) => console.log("accepted files", files)}
//       onReject={(files) => console.log("rejected files", files)}
//       maxSize={5 * 1024 ** 2}
//       accept={IMAGE_MIME_TYPE}
//       {...props}
//     >
//       <Group
//         justify="center"
//         gap="xl"
//         mih={220}
//         style={{ pointerEvents: "none" }}
//       >
//         <Dropzone.Accept>
//           <IconUpload
//             size={52}
//             color="var(--mantine-color-blue-6)"
//             stroke={1.5}
//           />
//         </Dropzone.Accept>
//         <Dropzone.Reject>
//           <IconX size={52} color="var(--mantine-color-red-6)" stroke={1.5} />
//         </Dropzone.Reject>
//         <Dropzone.Idle>
//           <IconPhoto
//             size={52}
//             color="var(--mantine-color-dimmed)"
//             stroke={1.5}
//           />
//         </Dropzone.Idle>

//         <div>
//           <Text size="xl" inline>
//             Drag images here or click to select files
//           </Text>
//           <Text size="sm" c="dimmed" inline mt={7}>
//             Attach as many files as you like, each file should not exceed 5mb
//           </Text>
//         </div>
//       </Group>
//     </Dropzone>
//   );
// }

"use client";

import { useState, useRef } from "react";
import { Group, Text, Progress } from "@mantine/core";
import {
  Dropzone,
  PDF_MIME_TYPE,
  MS_POWERPOINT_MIME_TYPE,
  MS_WORD_MIME_TYPE,
} from "@mantine/dropzone";
import { IconUpload, IconPhoto, IconX } from "@tabler/icons-react";

export function DropzoneSection({ onUploaded }) {
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const abortRef = useRef(null);

  async function handleDrop(files) {
    for (const file of files) {
      try {
        setStatus(`Signing ${file.name}…`);
        // get presigned URL from our API
        const signRes = await fetch("/api/s3-upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
          }),
        });
        if (!signRes.ok) throw new Error("Failed to get signed URL");
        const { url, key } = await signRes.json();

        // 2) put to S3 with progress
        setStatus(`Uploading ${file.name}…`);
        await new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          abortRef.current = () => xhr.abort();

          xhr.upload.addEventListener("progress", (evt) => {
            if (evt.lengthComputable) {
              setProgress(Math.round((evt.loaded / evt.total) * 100));
            }
          });
          xhr.onload = () =>
            xhr.status >= 200 && xhr.status < 300
              ? resolve()
              : reject(new Error(`S3 PUT failed: ${xhr.status}`));
          xhr.onerror = () => reject(new Error("Network error"));
          xhr.onabort = () => reject(new Error("Upload aborted"));

          xhr.open("PUT", url);
          xhr.setRequestHeader(
            "Content-Type",
            file.type || "application/octet-stream"
          );
          xhr.send(file);
        });

        // setStatus(`Done: ${file.name}`);
        if (onUploaded) onUploaded({ key, file });
        // TODO: tell our API the upload is complete and we can start processing
      } catch (err) {
        console.error(err);
        setStatus(`Error: ${err.message}`);
      } finally {
        setProgress(0);
        abortRef.current = null;
      }
    }
  }

  return (
    <div className="space-y-3">
      <Dropzone
        onDrop={handleDrop}
        onReject={(files) => console.log("rejected", files)}
        maxSize={25 * 1024 ** 2}
        accept={[PDF_MIME_TYPE]} // only allow PDF for now
        className="rounded-2xl shadow-sm"
      >
        <Group
          justify="center"
          gap="xl"
          mih={220}
          style={{ pointerEvents: "none" }}
        >
          <Dropzone.Accept>
            <IconUpload
              size={52}
              color="var(--mantine-color-blue-6)"
              stroke={1.5}
            />
          </Dropzone.Accept>
          <Dropzone.Reject>
            <IconX size={52} color="var(--mantine-color-red-6)" stroke={1.5} />
          </Dropzone.Reject>
          <Dropzone.Idle>
            <IconPhoto
              size={52}
              color="var(--mantine-color-dimmed)"
              stroke={1.5}
            />
          </Dropzone.Idle>

          <div>
            <Text size="xl" inline>
              Drag files here or click to select
            </Text>
            <Text size="sm" c="dimmed" inline mt={7}>
              Each file ≤ {process.env.NEXT_PUBLIC_MAX_UPLOAD_MB || 25} MB
            </Text>
          </div>
        </Group>
      </Dropzone>

      {abortRef.current && (
        <>
          <Progress value={progress} />
          <button
            className="px-3 py-1 rounded bg-gray-100"
            onClick={() => abortRef.current?.()}
          >
            Cancel upload
          </button>
        </>
      )}
      {/* <p className="text-sm text-gray-500">{status}</p> */}
    </div>
  );
}
