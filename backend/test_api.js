const axios = require('axios');

async function test() {
  try {
    console.log("Testing GET /api/classes...");
    const resGet = await axios.get('http://localhost:5000/api/classes');
    console.log("GET Result:", resGet.data);

    console.log("Testing POST /api/classes...");
    const resPost = await axios.post('http://localhost:5000/api/classes', { name: "Test Class" });
    console.log("POST Result:", resPost.data);

    console.log("Testing DELETE /api/classes...");
    const resDelete = await axios.delete(`http://localhost:5000/api/classes/${resPost.data.id}`);
    console.log("DELETE Result:", resDelete.data);
  } catch (err) {
    if (err.response) {
      console.error(`Error ${err.response.status}:`, err.response.data);
    } else {
      console.error("Error:", err.message);
    }
  }
}

test();
