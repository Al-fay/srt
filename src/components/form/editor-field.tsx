import { useEffect, useRef } from "react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { CKEditor } from "ckeditor4-react";
import { getErrorMessage } from "@/lib/form-errors";
import { api, uploadFile } from "@/lib/api";
import { FieldError } from "../ui/field";
import { toast } from "sonner";

type Props = {
  field: AnyFieldApi;
};

type UploadedImage = {
  url: string;
  path: string;
};

export function EditorField({ field }: Props) {
  const editorRef = useRef<any>(null);
  const uploadedImagesRef = useRef<Map<string, UploadedImage>>(new Map());
  const deletedImagesRef = useRef<Set<string>>(new Set());
  const cleanupTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const uploadImage = async (file: File) => {
    const response = await uploadFile<any>("/surat/figure", file, "file");

    console.log("UPLOAD API RESPONSE:", response);
    console.log("UPLOAD API RESPONSE JSON:", JSON.stringify(response, null, 2));

    const uploaded = response?.file;

    if (!uploaded?.path || !uploaded?.url) {
      console.error("Invalid upload response:", response);

      throw new Error(
        `Data gambar tidak lengkap. Response: ${JSON.stringify(response)}`,
      );
    }

    uploadedImagesRef.current.set(uploaded.url, {
      url: uploaded.url,
      path: uploaded.path,
    });

    return { url: uploaded.url, response };
  };

  const syncDarkMode = () => {
    const editor = editorRef.current;

    if (!editor) {
      return;
    }

    const isDark = document.documentElement.classList.contains("dark");

    try {
      if (editor.document) {
        const body = editor.document.getBody();

        if (body?.$) {
          body.$.classList.toggle("dark", isDark);
        }
      }

      const sourceTextarea = editor.container?.findOne(".cke_source");

      if (sourceTextarea?.$) {
        sourceTextarea.$.classList.toggle("dark", isDark);
      }
    } catch (error: any) {
      toast.error("Gagal sync dark mode:", error);
    }
  };

  const getCurrentImageUrls = (editor: any): Set<string> => {
    const urls = new Set<string>();

    if (!editor?.document) {
      return urls;
    }

    try {
      const images = editor.document.find("img");

      for (let i = 0; i < images.count(); i++) {
        const image = images.getItem(i);

        const src =
          image.getAttribute("src") || image.getAttribute("data-cke-saved-src");

        if (src) {
          urls.add(src);
        }
      }
    } catch (error: any) {
      toast.error("Gagal membaca image:", error);
    }

    return urls;
  };

  const deleteImage = async (image: UploadedImage) => {
    if (!image?.path) {
      return;
    }

    if (deletedImagesRef.current.has(image.path)) {
      return;
    }

    deletedImagesRef.current.add(image.path);

    try {
      await api("/surat/delete", {
        method: "DELETE",
        body: JSON.stringify({ path: image.path }),
      });

      uploadedImagesRef.current.delete(image.url);
    } catch (error: any) {
      deletedImagesRef.current.delete(image.path);

      toast.error("Gagal menghapus gambar:", error);
    }
  };

  const cleanupDeletedImages = (editor: any) => {
    if (!editor) {
      return;
    }

    const currentUrls = getCurrentImageUrls(editor);

    for (const [url, image] of uploadedImagesRef.current) {
      if (!currentUrls.has(url)) {
        void deleteImage(image);
      }
    }
  };

  const scheduleCleanup = (editor: any) => {
    if (cleanupTimeoutRef.current) {
      clearTimeout(cleanupTimeoutRef.current);
    }

    cleanupTimeoutRef.current = setTimeout(() => {
      cleanupDeletedImages(editor);
    }, 1000);
  };

  useEffect(() => {
    const observer = new MutationObserver(() => {
      syncDarkMode();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      observer.disconnect();

      if (cleanupTimeoutRef.current) {
        clearTimeout(cleanupTimeoutRef.current);
      }
    };
  }, []);

  const errors = field.state.meta.errors;

  return (
    <>
      <div className="surat-editor">
        <CKEditor
          editorUrl="/surat/ckeditor4/ckeditor.js"
          initData={field.state.value ?? ""}
          config={{
            height: 300,
            versionCheck: false,

            find_highlight: {
              element: "span",
              styles: {
                "background-color": "#ffff00",
                color: "#000000",
              },
            },

            colorButton_colors:
              "CF5D4E,454545,FFF,DDD,CCEAEE,66AB16,2a0246,dd3d38,e432cc,3532e4,32cfe4,e4326d,ffe600,00aeff,6200ff,48ff00,0099ff,001aff",

            filebrowserImageUploadUrl: "/surat/figure",
            uploadUrl: "/surat/figure",

            extraPlugins:
              "justify,tableresize,uploadimage,find,colorbutton,specialchar",
            placeholder: "Masukkan isi surat...",

            contentsCss: "/surat/ckeditor4/ckeditor-content.css",

            format_tags: "p;h1;h2;h3;h4;h5;h6",

            toolbar: [
              {
                name: "format",
                items: ["Cut", "Copy", "Paste", "Undo", "Redo"],
              },
              {
                name: "styles",
                items: ["Format", "Font", "FontSize", "colorButton"],
              },
              {
                name: "basicstyles",
                items: [
                  "Bold",
                  "Italic",
                  "Underline",
                  "Strike",
                  "Subscript",
                  "Superscript",
                ],
              },
              {
                name: "align",
                items: [
                  "JustifyLeft",
                  "JustifyCenter",
                  "JustifyRight",
                  "JustifyBlock",
                ],
              },
              {
                name: "paragraph",
                items: [
                  "NumberedList",
                  "BulletedList",
                  "Outdent",
                  "Indent",
                  "SpecialChar",
                ],
              },
              { name: "colors", items: ["TextColor", "BGColor"] },
              {
                name: "insert",
                items: ["Image", "Table", "HorizontalRule", "Link", "Unlink"],
              },
              { name: "document", items: ["RemoveFormat", "CopyFormatting"] },
              { name: "Find", items: ["Find", "Replace"] },
              { name: "tools", items: ["Maximize", "Source"] },
            ],

            table_defaultAttributes: { border: "1" },

            enterMode: 1,
            shiftEnterMode: 2,
            pasteFromWordRemoveFontStyles: false,
            pasteFromWordRemoveStyles: false,
            allowedContent: true,
            resize_enabled: true,
            language: "en",
          }}
          onInstanceReady={(event) => {
            const editor = event.editor;

            editorRef.current = editor;

            syncDarkMode();

            editor.on("change", () => {
              scheduleCleanup(editor);
            });

            (window as any).CKEDITOR.on(
              "dialogDefinition",
              (ev: any) => {
                if (ev.editor !== editor || ev.data.name !== "image") {
                  return;
                }

                const button = ev.data.definition
                  .getContents("Upload")
                  ?.get("uploadButton");

                if (!button) {
                  return;
                }

                button.onClick = (e: any) => {
                  const dialog = e.sender.getDialog();

                  const input = dialog
                    .getContentElement("Upload", "upload")
                    .getInputElement().$ as HTMLInputElement;

                  const file = input.files?.[0];

                  if (!file) {
                    editor.showNotification("Pilih gambar dulu", "warning");
                    return false;
                  }

                  uploadImage(file)
                    .then(({ url }) => {
                      dialog.selectPage("info");
                      dialog.setValueOf("info", "txtUrl", url);
                    })
                    .catch((error: unknown) => {
                      console.error("Upload image error:", error);

                      toast.error("Gagal upload gambar", {
                        description:
                          error instanceof Error
                            ? error.message
                            : String(error),
                      });
                    });

                  return false;
                };
              },
              null,
              null,
              20,
            );
          }}
          onChange={(event) => {
            field.handleChange(event.editor.getData() ?? "");
          }}
          // Paste / drag-drop gambar
          onFileUploadRequest={(event: any) => {
            const fileLoader = event.data.fileLoader;

            event.stop();

            console.log("CKEditor upload started:", fileLoader.file);

            uploadImage(fileLoader.file)
              .then(({ url, response }) => {
                console.log("CKEditor upload success:", {
                  url,
                  response,
                });

                fileLoader.url = url;
                fileLoader.responseData = JSON.stringify(response);

                fileLoader.onProgress?.(
                  fileLoader.file.size,
                  fileLoader.file.size,
                );

                fileLoader.onLoad?.();
              })
              .catch((error: unknown) => {
                console.error("CKEditor upload failed:", error);

                const message =
                  error instanceof Error ? error.message : String(error);

                fileLoader.message = message;
                fileLoader.onError?.(message);

                toast.error("Gagal upload gambar", {
                  description: message,
                });
              });
          }}
        />
      </div>

      {errors.length > 0 && (
        <FieldError>{getErrorMessage(errors[0])}</FieldError>
      )}
    </>
  );
}
