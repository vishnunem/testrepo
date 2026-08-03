import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [searchText, setSearchText] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedListing, setSelectedListing] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [requests, setRequests] = useState([]);
  const [requestMessage, setRequestMessage] = useState("");
  const [requestNote, setRequestNote] = useState("");
  const [favoriteMessage, setFavoriteMessage] = useState("");

  const [adminMessage, setAdminMessage] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newListing, setNewListing] = useState({
    title: "",
    location: "",
    price: "",
    bedrooms: "",
    bathrooms: "",
    description: "",
    image_url: "",
  });
  const isAdmin = currentUser?.role === "admin";

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/listings`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch listings");
        }

        return res.json();
      })
      .then((data) => {
        setListings(data);
        setSelectedListing(data[0] || null);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load listings");
        setLoading(false);
      });
  }, []);
  const handleSignup = async (event) => {
    event.preventDefault();

    const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: signupName,
        email: signupEmail,
        password: signupPassword,
      }),
    });

    const data = await response.json();
    alert(data.message || data.error);
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      if (!response.ok) {
        throw new Error("Login failed");
      }

      const data = await response.json();

      setToken(data.token);
      setCurrentUser(data.user);
      alert("Login successful!");
    } catch (error) {
      alert(error.message);
    }
  };

  const saveFavorite = async () => {
    if (!token) {
      alert("Please login first.");
      return;
    }
    if (!selectedListing) {
      alert("Please select a listing first.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/favorites`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          listingId: selectedListing.id,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to save favorite");
      }
      const data = await response.json();

      setFavoriteMessage(data.message || "Favorite saved successfully!");
    } catch (error) {
      setFavoriteMessage(error.message);
    }
  };

  const submitRequest = async () => {
    if (!token) {
      alert("Please login first.");
      return;
    }
    if (!selectedListing) {
      alert("Please select a listing first.");
      return;
    }
    if (!requestNote.trim()) {
      setRequestMessage("Please add a short message before submitting.");
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/api/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          listing_id: selectedListing.id,
          message: requestNote.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to submit request");
      }

      const data = await response.json();

      setRequestMessage(data.message || "Request submitted successfully!");
      setRequestNote("");
    } catch (error) {
      setRequestMessage(error.message);
    }
  };

  const loadFavorites = async () => {
    if (!token) {
      alert("Please login first.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/favorites`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to load favorites");
      }

      const data = await response.json();
      setFavorites(data);
    } catch (error) {
      alert(error.message);
    }
  };

  const loadRequests = async () => {
    if (!token) {
      alert("Please login first.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/requests`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to load requests");
      }

      const data = await response.json();
      setRequests(data);
    } catch (error) {
      alert(error.message);
    }
  };

  const removeFavorite = async (listingId) => {
    if (!token) {
      alert("Please login first.");
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/favorites/${listingId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to remove favorite");
      }

      loadFavorites();
      alert("Favorite removed successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  const filteredListings = listings.filter((listing) => {
    const matchesSearch =
      listing.title.toLowerCase().includes(searchText.toLowerCase()) ||
      listing.location.toLowerCase().includes(searchText.toLowerCase());

    const matchesPrice = maxPrice === "" || listing.price <= Number(maxPrice);

    return matchesSearch && matchesPrice;
  });

  const addListing = async (event) => {
    event.preventDefault();

    if (!isAdmin) {
      setAdminMessage("Please login as admin.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/listings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newListing),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to add listing");
      }

      const data = await response.json();

      setListings((currentListings) => [...currentListings, data.listing]);

      setAdminMessage(data.message || "Listing added successfully!");

      setNewListing({
        title: "",
        location: "",
        price: "",
        bedrooms: "",
        bathrooms: "",
        description: "",
        image_url: "",
      });
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const deleteListing = async (listingId) => {
    if (!isAdmin) {
      setAdminMessage("Please login as admin.");
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/listings/${listingId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete listing");
      }

      setListings((currentListings) =>
        currentListings.filter((listing) => listing.id !== listingId),
      );
      if (selectedListing?.id === listingId) {
        const nextListing = listings.find((listing) => listing.id !== listingId);
        setSelectedListing(nextListing || null);
      }

      setAdminMessage("Listing deleted successfully!");
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const updatePrice = async () => {
    if (!isAdmin) {
      setAdminMessage("Please login as admin.");
      return;
    }

    if (!selectedListing) {
      setAdminMessage("Please select a listing first.");
      return;
    }

    if (!newPrice) {
      setAdminMessage("Please enter a new price.");
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/listings/${selectedListing.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            price: Number(newPrice),
          }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update listing");
      }

      const data = await response.json();

      setListings((currentListings) =>
        currentListings.map((listing) =>
          listing.id === selectedListing.id ? data.listing : listing,
        ),
      );

      setSelectedListing(data.listing);
      setNewPrice("");
      setAdminMessage("Listing updated successfully!");
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  if (loading) {
    return <p>Loading listings...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <main
      style={{
        maxWidth: "1080px",
        margin: "0 auto",
        padding: "24px",
        fontFamily: "Arial, sans-serif",
        color: "#1f2937",
      }}
    >
      <header
        style={{
          background: "linear-gradient(135deg,#2563eb,#3b82f6)",
          color: "white",
          padding: "40px",
          borderRadius: "16px",
          textAlign: "center",
          marginBottom: "35px",
          boxShadow: "0 12px 30px rgba(0,0,0,0.15)",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "40px" }}> Rental Scout</h1>

        <p
          style={{
            marginTop: "12px",
            fontSize: "18px",
            opacity: 0.9,
          }}
        >
          Find your perfect rental property with ease.
        </p>
      </header>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "24px",
          marginBottom: "30px",
        }}
      >
        {/* Signup Card */}

        <div
          style={{
            background: "white",
            padding: "24px",
            borderRadius: "12px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
          }}
        >
          <h2>Sign Up</h2>
          <form onSubmit={handleSignup}>
            <input
              placeholder="Name"
              value={signupName}
              onChange={(e) => setSignupName(e.target.value)}
            />
            <input
              placeholder="Email"
              value={signupEmail}
              onChange={(e) => setSignupEmail(e.target.value)}
            />
            <input
              placeholder="Password"
              type="password"
              value={signupPassword}
              onChange={(e) => setSignupPassword(e.target.value)}
            />
            <button
              type="submit"
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "8px",
                background: "#2563eb",
                color: "white",
                border: "none",
                cursor: "pointer",
              }}
            >
              {" "}
              Signup
            </button>
          </form>
        </div>
        <div
          style={{
            background: "white",
            padding: "24px",
            borderRadius: "12px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
          }}
        >
          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            <button type="submit">Login</button>
          </form>
        </div>
      </div>
      {token && (
        <button
          onClick={() => {
            setToken("");
            setCurrentUser(null);
            setFavorites([]);
            setRequests([]);
            setFavoriteMessage("");
            setRequestMessage("");
            setRequestNote("");
            setAdminMessage("");
          }}
        >
          Logout
        </button>
      )}
      <br></br>
      {token ? (
        <p>Logged in successfully.</p>
      ) : (
        <p>Please login to save favorites and submit requests.</p>
      )}
      <br></br>
      {isAdmin && (
        <section
          style={{
            background: "#ffffff",
            padding: "24px",
            borderRadius: "16px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            marginBottom: "30px",
          }}
        >
          <h2 style={{ marginTop: 0 }}> Admin Dashboard</h2>

          <p style={{ marginTop: 0 }}>
            Add, update, or delete listings. Admin login is required.
          </p>

          {adminMessage && (
            <p
              style={{
                background: "#dcfce7",
                color: "#166534",
                padding: "10px",
                borderRadius: "8px",
              }}
            >
              {adminMessage}
            </p>
          )}
          <form onSubmit={addListing}>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="text"
                placeholder="Title"
                value={newListing.title}
                onChange={(e) =>
                  setNewListing({
                    ...newListing,
                    title: e.target.value,
                  })
                }
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="text"
                placeholder="Location"
                value={newListing.location}
                onChange={(e) =>
                  setNewListing({
                    ...newListing,
                    location: e.target.value,
                  })
                }
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="number"
                placeholder="Price"
                value={newListing.price}
                onChange={(e) =>
                  setNewListing({
                    ...newListing,
                    price: e.target.value,
                  })
                }
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="number"
                placeholder="Bedrooms"
                value={newListing.bedrooms}
                onChange={(e) =>
                  setNewListing({
                    ...newListing,
                    bedrooms: e.target.value,
                  })
                }
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div style={{ marginBottom: "16px" }}>
              <input
                type="number"
                placeholder="Bathrooms"
                value={newListing.bathrooms}
                onChange={(e) =>
                  setNewListing({
                    ...newListing,
                    bathrooms: e.target.value,
                  })
                }
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <textarea
              placeholder="Description"
              value={newListing.description}
              onChange={(e) =>
                setNewListing({
                  ...newListing,
                  description: e.target.value,
                })
              }
            />

            <br />
            <br />

            <input
              type="text"
              placeholder="Image URL"
              value={newListing.image_url}
              onChange={(e) =>
                setNewListing({
                  ...newListing,
                  image_url: e.target.value,
                })
              }
            />

            <br />
            <br />

            <button type="submit">Add Listing</button>
          </form>

          <hr />
        </section>
      )}
      {selectedListing && (
        <>
          <h2>Selected Rental</h2>
          <section
            style={{
              marginTop: "20px",
              padding: "18px",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
              backgroundColor: "#ffffff",
              boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
            }}
          >
            <h2>Listing Details</h2>

            <img
              src={selectedListing.image_url}
              alt={selectedListing.title}
              onError={(event) => {
                event.currentTarget.src =
                  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80";
              }}
              style={{
                width: "100%",
                height: "280px",
                objectFit: "cover",
                display: "block",
                borderRadius: "8px",
                marginBottom: "10px",
              }}
            />

            <p>
              <strong>Title:</strong> {selectedListing.title}
            </p>

            <p>
              <strong>Location:</strong> {selectedListing.location}
            </p>

            <p>
              <strong>Price:</strong> Rs. {selectedListing.price}
            </p>

            <p>
              <strong>Bedrooms:</strong> {selectedListing.bedrooms}
            </p>

            <p>
              <strong>Bathrooms:</strong> {selectedListing.bathrooms}
            </p>

            <p>
              <strong>Description:</strong>{" "}
              {selectedListing.description || "No description available"}
            </p>
            {token && (
              <>
                <button onClick={saveFavorite}>Save Favorite</button>
                {favoriteMessage && <p>{favoriteMessage}</p>}
                <textarea
                  placeholder="Message to landlord"
                  value={requestNote}
                  onChange={(event) => setRequestNote(event.target.value)}
                  style={{
                    display: "block",
                    width: "100%",
                    marginTop: "10px",
                  }}
                />
                <button onClick={submitRequest} style={{ marginLeft: "10px" }}>
                  Submit Request
                </button>
                {requestMessage && <p>{requestMessage}</p>}
              </>
            )}
            {token && (
              <>
                <button onClick={loadFavorites}>View My Favorites</button>
                <button onClick={loadRequests} style={{ marginLeft: "10px" }}>
                  View My Requests
                </button>
              </>
            )}

            {isAdmin && (
              <div style={{ marginTop: "10px" }}>
                <input
                  type="number"
                  placeholder="New price"
                  value={newPrice}
                  onChange={(event) => setNewPrice(event.target.value)}
                />
                <button onClick={updatePrice} style={{ marginLeft: "10px" }}>
                  Update Price
                </button>
              </div>
            )}
          </section>
        </>
      )}
      <input
        type="text"
        placeholder="Search by title or location"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
      />

      <input
        type="number"
        placeholder="Maximum price"
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
        style={{ marginLeft: "10px" }}
      />

      <h2 style={{ marginTop: "24px" }}>Available Rentals</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "16px",
          marginTop: "12px",
        }}
      >
        {filteredListings.length === 0 && <p>No rentals match your search.</p>}
        {filteredListings.map((listing) => (
          <section
            key={listing.id}
            onClick={() => setSelectedListing(listing)}
            style={{
              cursor: "pointer",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
              padding: "14px",
              backgroundColor: "#ffffff",
              boxShadow: "0 4px 14px rgba(15, 23, 42, 0.06)",
            }}
          >
            <img
              src={listing.image_url}
              alt={listing.title}
              onError={(event) => {
                event.currentTarget.src =
                  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80";
              }}
              style={{
                width: "100%",
                height: "180px",
                objectFit: "cover",
                display: "block",
                borderRadius: "8px",
                marginBottom: "8px",
              }}
            />

            <h2>{listing.title}</h2>
            <p>{listing.location}</p>
            <p style={{ fontWeight: 700 }}>Rs. {listing.price}</p>
            <p>
              {listing.bedrooms} bedrooms, {listing.bathrooms} bathrooms
            </p>

            {isAdmin && (
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  deleteListing(listing.id);
                }}
              >
                Delete Listing
              </button>
            )}
          </section>
        ))}
      </div>
      {token && (
        <>
          <h2>My Favorites</h2>
          {favorites.length === 0 && <p>No favorites yet.</p>}
          {favorites.map((favorite) => (
            <div key={favorite.id}>
              <h3>{favorite.title}</h3>
              <p>{favorite.location}</p>
              <p>Rs. {favorite.price}</p>

              <button onClick={() => removeFavorite(favorite.id)}>
                Remove Favorite
              </button>
            </div>
          ))}
          <h2>My Rental Requests</h2>
          {requests.length === 0 && <p>No rental requests yet.</p>}
          {requests.map((request) => (
            <div key={request.id}>
              <p>
                <strong>Listing:</strong> {request.title}
              </p>
              <p>
                <strong>Location:</strong> {request.location}
              </p>
              <p>
                <strong>Message:</strong> {request.message}
              </p>
              <p>
                <strong>Status:</strong> {request.status}
              </p>
            </div>
          ))}
        </>
      )}
    </main>
  );
}

export default App;
