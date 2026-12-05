(() => {
  if (!['localhost', '127.0.0.1', '::1'].includes(location.hostname)) return;
  const inviteAssets = 'https://assets.saath.studio/invite/';
  const showcase = 'https://saath.studio/showcase/';
  const monogram = 'https://logo.saath.studio/';
  const invite = window.INVITATION;
  if (!invite) return;
  invite.root = inviteAssets;
  if (invite.brand) invite.brand.mark = '/brand/shehnai-mark.png';
  const remap = value => {
    if (typeof value !== 'string') return value;
    return value
      .replace(/^\/wedding-sample-media\/showcase\//, showcase)
      .replace(/^\/wedding-sample-media\/monogram\//, monogram);
  };
  const photos = invite.data?.photos;
  if (Array.isArray(photos)) photos.forEach(photo => { photo.src = remap(photo.src); });
  if (invite.data) {
    invite.data.logoSrc = remap(invite.data.logoSrc);
    invite.data.logoDark = remap(invite.data.logoDark);
  }
})();
