import React, {useState, useEffect} from "react";
import './App.css';

function App(){

  // State management
  const [contacts, setContacts] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  // Validation State
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);
  const [status, setStatus] = useState('');       //  Success or err message

  // Fetch contacts on load
  useEffect(() => {
    fetchContacts();
  }, []);


  // Validate form on data change
  useEffect(() => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if(!formData.name.trim()){
      newErrors.name = "Name is Required";
    }
    if(!formData.email.trim()){
      newErrors.email = "Email is Required";
    }else if(!emailRegex.test(formData.email)){
      newErrors.email = "Invalid Email Format. Please Enter the Correct Email";
    }
    if(!formData.phone.trim()){
      newErrors.phone = "Phone is Required";
    }
    setErrors(newErrors);

    setIsValid(Object.keys(newErrors).length === 0 && formData.name && formData.email && formData.phone);

  }, [formData]);


  const fetchContacts = async () => {
    try{
      const res = await fetch('http://localhost:3000/api/contacts');
      const data = await res.json();
      setContacts(data);
    }catch(err){
      console.error("Error fetching contacts:", err);
    }
  };

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!isValid){
      return;
    }
    try{
      const res = await fetch('http://localhost:3000/api/contacts', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(formData),
      });

      if(res.ok){
        setStatus('Contact added Successfully...');
        setFormData({
          name:'',
          email: '',
          phone: '',        // clear from
          message: ''
        });
        fetchContacts();    // Refresh list without reload
        setTimeout(() => setStatus(''), 3000);
      }
    }catch(err){
      setStatus('Failed to add contact.');
    }
  };

  const handleDelete = async (id) => {
    // await fetch(`http://localhost/3000/api/contact/${id}`, {method: 'DELETE'});
    // fetchContacts();
    console.log("Attempting to delete contact with ID: ", id);
    if(!window.confirm("Are you sure you want to delete this contact?")){
      return;
    }
       try{
        const res =  await fetch(`http://localhost/3000/api/contact/${id}`, {method: 'DELETE'});
       if(res.ok){
        console.log("Delete Successfully");
        fetchContacts();
        setTimeout(() => setStatus(''), 3000);
       }else{
        const errorData = await res.json();
        console.error("Server Error : ", errorData);
        alert("Failed to delete : " + (errorData.message || "Unknown error"));
        }
       }
        catch(err){
        console.error("Network error : ", err);
        alert("Error deleting contact. Is the server running?");
       }
  };

  return (
    <div className="container">
      <h1>Contact Management</h1>

      {/* Contact Form */}
      <div className="from-card">
        <h2>Add New Contact</h2> 
        {status && <div className="status-msg">{status}</div>}

        <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name *</label>
          <input name="name" value={formData.name} onChange={handleChange} className={errors.name ? 'error-input' : ''}/>
          {errors.name && <small className="error-text">{errors.name}</small>}
        </div>

        <div className="form-group">
          <label>Email *</label>
          <input name="email" value={formData.email} onChange={handleChange} className={errors.email ? 'error-input' : ''}/>
          {errors.email && <small className="error-text">{errors.email}</small>}
        </div>

        <div className="form-group">
          <label>Phone *</label>
          <input name="phone" value={formData.phone} onChange={handleChange} className={errors.phone ? 'error-input' : ''}/>
          {errors.phone && <small className="error-text">{errors.phone}</small>}
        </div>

        <div className="form-group">
          <label>Message (Optional)</label>
          <textarea name="message" value={formData.message} onChange={handleChange}/>
        </div>

      {/* Submit Disabled if invalid */ }
      <button type="submit" disabled={!isValid} className="submit-btn">Submit Contact</button>
      </form>
      </div>
      


      {/*  Display Contact*/ }
      <div className="list-section">
        <h2>Contact List</h2>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Message</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {contacts.map((contact) => (
                <tr key={contact.id}>
                  {/* <td>{contact._id}</td> */}
                  <td>{contact.name}</td>
                  <td>{contact.email}</td>
                  <td>{contact.phone}</td>
                  <td>{contact.message || '-'}</td>

                  <td>
                    <button onClick={() => handleDelete(contact._id)} className="delete-btn">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
              {contacts.length === 0 && <p className="no-data">No Contacts Found.</p>}
        </div>
      </div>
    </div>
  );
}

export default App;