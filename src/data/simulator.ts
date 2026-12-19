export async function simulatePayment(fail: boolean) {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  return !fail;
}
