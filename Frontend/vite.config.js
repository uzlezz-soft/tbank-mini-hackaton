export default {
  server: {
    proxy: {
      '/weatherforecast': 'http://localhost:5184',
      '/api': 'http://localhost:5184',
      '/seed': 'http://localhost:5184'
    }
  }
}