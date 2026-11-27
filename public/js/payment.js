/* ==========================================================================
   Payment Module (Disabled - Resume Builder is 100% Free)
   ========================================================================== */

const Payment = {
  async initiateCheckout({ onSuccess }) {
    // 100% Free - Immediately triggers success callback with zero friction
    if (typeof onSuccess === 'function') {
      onSuccess({ success: true, isFree: true });
    }
  }
};
