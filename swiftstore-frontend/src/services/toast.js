// Toast notification event emitter utility
export const showToast = (message, type = "info") => {
  window.dispatchEvent(
    new CustomEvent("swiftstore:toast", {
      detail: { message, type, id: Date.now() + Math.random() },
    })
  );
};
