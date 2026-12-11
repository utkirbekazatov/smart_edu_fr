import axios from "axios";

export default axios.create({
    baseURL: "https://smart-edu-backend-vdcl.onrender.com/api/",
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
    }
});
