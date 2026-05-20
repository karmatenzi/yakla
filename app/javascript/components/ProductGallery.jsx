import React, { useState } from 'react';

export default function ProductGallery({ images }) {
  const imgList = JSON.parse(images || "[]");
  const [activeImg, setActiveImg] = useState(imgList[0] || "https://placeholder.com");

  return (
    <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px' }}>
      <img src={activeImg} alt="Product" style={{ width: '100%', height: '300px', objectFit: 'cover' }} />
      <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
        {imgList.map((img, i) => (
          <img key={i} src={img} onClick={() => setActiveImg(img)} style={{ width: '60px', height: '60px', cursor: 'pointer', border: activeImg === img ? '2px solid blue' : '1px solid #ccc' }} />
        ))}
      </div>
    </div>
  );
}
