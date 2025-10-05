const TestIndex = () => {
  return (
    <div style={{ padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
      <h1 style={{ color: 'blue', fontSize: '24px' }}>Test Sayfası</h1>
      <p style={{ color: 'green', fontSize: '16px' }}>Uygulama çalışıyor!</p>
      <div style={{ 
        width: '200px', 
        height: '200px', 
        backgroundColor: 'red', 
        margin: '20px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontSize: '18px'
      }}>
        3D Test Alanı
      </div>
    </div>
  );
};

export default TestIndex;
