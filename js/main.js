/* TLC Electric
   Menu toggle, plus the estimate form.

   The form in estimate.html POSTs to FormSubmit. This file shows photo
   previews, compresses images in the browser, and keeps the combined
   upload under FormSubmit's size limit. Without JavaScript the form
   still submits as a normal multipart POST.
*/
(function () {
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");

  function setOpen(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (header && toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      setOpen(open);
      if (open) {
        var first = nav.querySelector("a");
        if (first) first.focus();
      }
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (!header.contains(event.target)) setOpen(false);
    });
  }

  var sentBanner = document.querySelector("#sent-banner");
  if (sentBanner && /(?:\?|&)sent=1(?:&|$)/.test(window.location.search)) {
    sentBanner.hidden = false;
  }

  var form = document.querySelector("#estimate-form");
  if (!form) return;

  var status = document.querySelector("#form-status");
  var photoInput = document.querySelector("#photos");
  var photoStatus = document.querySelector("#photos-status");
  var previewList = document.querySelector("#photo-previews");
  var attachmentFields = document.querySelector("#attachment-fields");
  var submitButton = form.querySelector('[type="submit"]');

  var MAX_PHOTOS = 5;
  var MAX_EDGE = 1600;
  var JPEG_QUALITY = 0.82;
  var MAX_TOTAL_BYTES = Math.round(9.5 * 1024 * 1024);

  var photos = [];
  var compressJob = Promise.resolve();
  var submitting = false;

  function setStatus(node, message) {
    if (node) node.textContent = message || "";
  }

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function totalBytes() {
    return photos.reduce(function (sum, photo) {
      return sum + photo.file.size;
    }, 0);
  }

  function isImageFile(file) {
    if (file.type && file.type.indexOf("image/") === 0) return true;
    return /\.(jpe?g|png|gif|webp|bmp|heic|heif|tiff?)$/i.test(file.name || "");
  }

  function emailFriendly(file) {
    return /^(image\/(jpeg|jpg|png|gif|webp))$/i.test(file.type || "");
  }

  function jpegName(name) {
    return String(name || "photo").replace(/\.[^.]+$/, "") + ".jpg";
  }

  function assignFiles(input, files) {
    try {
      var transfer = new DataTransfer();
      files.forEach(function (file) {
        transfer.items.add(file);
      });
      input.files = transfer.files;
    } catch (error) {
      /* Older browsers keep the original FileList. */
    }
  }

  function syncPhotoInput() {
    if (!photoInput) return;
    assignFiles(
      photoInput,
      photos.map(function (photo) {
        return photo.file;
      })
    );
  }

  function canvasToJpeg(canvas) {
    return new Promise(function (resolve) {
      if (canvas.toBlob) {
        canvas.toBlob(
          function (blob) {
            resolve(blob);
          },
          "image/jpeg",
          JPEG_QUALITY
        );
        return;
      }
      try {
        var dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
        var parts = dataUrl.split(",");
        var binary = atob(parts[1] || "");
        var bytes = new Uint8Array(binary.length);
        for (var i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
        resolve(new Blob([bytes], { type: "image/jpeg" }));
      } catch (error) {
        resolve(null);
      }
    });
  }

  function drawToCanvas(source, width, height) {
    var scale = Math.min(1, MAX_EDGE / Math.max(width, height));
    var canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    var context = canvas.getContext("2d");
    if (!context) return null;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  function compressWithBitmap(file) {
    if (!window.createImageBitmap) return Promise.reject(new Error("no bitmap"));
    return createImageBitmap(file, { imageOrientation: "from-image" }).then(function (bitmap) {
      var canvas = drawToCanvas(bitmap, bitmap.width, bitmap.height);
      if (bitmap.close) bitmap.close();
      if (!canvas) return Promise.reject(new Error("no canvas"));
      return canvasToJpeg(canvas);
    });
  }

  function compressWithImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var image = new Image();
      image.onload = function () {
        var canvas = drawToCanvas(image, image.naturalWidth || image.width, image.naturalHeight || image.height);
        URL.revokeObjectURL(url);
        if (!canvas) {
          reject(new Error("no canvas"));
          return;
        }
        canvasToJpeg(canvas).then(resolve, reject);
      };
      image.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("decode failed"));
      };
      image.src = url;
    });
  }

  function compressPhoto(file) {
    return compressWithBitmap(file)
      .catch(function () {
        return compressWithImage(file);
      })
      .then(function (blob) {
        if (!blob) return file;
        var compressed = new File([blob], jpegName(file.name), {
          type: "image/jpeg",
          lastModified: Date.now()
        });
        if (compressed.size < file.size || !emailFriendly(file)) return compressed;
        return file;
      })
      .catch(function () {
        return file;
      });
  }

  function renderPreviews() {
    if (!previewList) return;
    previewList.innerHTML = "";
    photos.forEach(function (photo, index) {
      var item = document.createElement("li");
      item.className = "photo-preview";

      var thumb = document.createElement("img");
      thumb.src = photo.previewUrl;
      thumb.alt = "";
      thumb.width = 72;
      thumb.height = 72;

      var meta = document.createElement("div");
      meta.className = "photo-meta";
      var name = document.createElement("p");
      name.className = "photo-name";
      name.textContent = photo.file.name;
      var size = document.createElement("p");
      size.className = "photo-size";
      size.textContent = formatSize(photo.file.size);
      if (photo.originalSize && photo.originalSize !== photo.file.size) {
        size.textContent += " (was " + formatSize(photo.originalSize) + ")";
      }
      meta.appendChild(name);
      meta.appendChild(size);

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "photo-remove";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove " + photo.file.name);
      remove.addEventListener("click", function () {
        removePhoto(index);
      });

      item.appendChild(thumb);
      item.appendChild(meta);
      item.appendChild(remove);
      previewList.appendChild(item);
    });
    previewList.hidden = photos.length === 0;
  }

  function updatePhotoSummary(extraMessage) {
    var parts = [];
    if (extraMessage) parts.push(extraMessage);
    if (photos.length) {
      parts.push(
        photos.length +
          (photos.length === 1 ? " photo" : " photos") +
          ", " +
          formatSize(totalBytes()) +
          " total."
      );
    }
    if (photos.length && totalBytes() > MAX_TOTAL_BYTES) {
      parts.push("Please remove a photo or choose smaller pictures so the upload stays under 9.5 MB.");
    }
    setStatus(photoStatus, parts.join(" "));
  }

  function removePhoto(index) {
    var removed = photos.splice(index, 1)[0];
    if (removed && removed.previewUrl) URL.revokeObjectURL(removed.previewUrl);
    syncPhotoInput();
    renderPreviews();
    updatePhotoSummary();
  }

  function previewUrlFor(file) {
    try {
      return URL.createObjectURL(file);
    } catch (error) {
      return "";
    }
  }

  function addSelectedFiles(fileList) {
    var incoming = Array.prototype.slice.call(fileList || []);
    var messages = [];
    var skippedNonImage = 0;
    var skippedLimit = 0;

    incoming.forEach(function (file) {
      if (!isImageFile(file)) {
        skippedNonImage += 1;
        return;
      }
      if (photos.length >= MAX_PHOTOS) {
        skippedLimit += 1;
        return;
      }
      photos.push({
        file: file,
        originalSize: file.size,
        previewUrl: previewUrlFor(file)
      });
    });

    if (skippedNonImage) {
      messages.push(
        skippedNonImage === 1
          ? "One file was skipped because it is not an image."
          : skippedNonImage + " files were skipped because they are not images."
      );
    }
    if (skippedLimit) {
      messages.push("You can add up to 5 photos. Extra files were left off.");
    }

    renderPreviews();
    updatePhotoSummary(messages.join(" ") || "Preparing photos…");

    compressJob = compressJob.then(function () {
      return Promise.all(
        photos.map(function (photo) {
          if (photo.compressed) return photo;
          return compressPhoto(photo.file).then(function (file) {
            photo.file = file;
            photo.compressed = true;
            return photo;
          });
        })
      );
    }).then(function () {
      syncPhotoInput();
      renderPreviews();
      updatePhotoSummary(messages.join(" "));
    });

    return compressJob;
  }

  function prepareAttachmentFields() {
    if (!attachmentFields || !photoInput) return;
    attachmentFields.innerHTML = "";
    photoInput.removeAttribute("name");
    photos.forEach(function (photo, index) {
      var input = document.createElement("input");
      input.type = "file";
      input.name = index === 0 ? "attachment" : "attachment_" + (index + 1);
      input.tabIndex = -1;
      assignFiles(input, [photo.file]);
      attachmentFields.appendChild(input);
    });
  }

  if (photoInput) {
    photoInput.addEventListener("change", function () {
      addSelectedFiles(photoInput.files);
    });
  }

  form.addEventListener("submit", function (event) {
    var honey = form.querySelector('[name="_honey"]');
    if (honey && honey.value) {
      event.preventDefault();
      return;
    }

    if (submitting) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    submitting = true;
    if (submitButton) submitButton.disabled = true;
    setStatus(status, "Sending your estimate request…");

    compressJob
      .then(function () {
        if (photos.length > MAX_PHOTOS) {
          throw new Error("You can add up to 5 photos.");
        }
        if (totalBytes() > MAX_TOTAL_BYTES) {
          throw new Error(
            "Those photos are still too large to send together. Remove a photo or choose smaller pictures, or email them to terry@tlcelectric.co."
          );
        }
        syncPhotoInput();
        prepareAttachmentFields();
        HTMLFormElement.prototype.submit.call(form);
      })
      .catch(function (error) {
        submitting = false;
        if (submitButton) submitButton.disabled = false;
        setStatus(status, error && error.message ? error.message : "The request could not be sent. Call 314-486-2844 or email terry@tlcelectric.co.");
      });
  });
})();
