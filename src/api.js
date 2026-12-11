import axios from "axios";

export default axios.create({
    baseURL: "https://smart-edu-backend-vdcl.onrender.com",
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
    }
});
