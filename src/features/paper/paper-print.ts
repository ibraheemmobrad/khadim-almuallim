/** Opens the print window once the fonts and images of the paper are ready to be drawn. */
export async function paperPrint(paper: HTMLElement): Promise<void> {
  const images = [...paper.querySelectorAll('img')];
  // A damaged image must not prevent printing the rest.
  await Promise.allSettled([document.fonts.ready, ...images.map((image) => image.decode())]);
  window.print();
}
