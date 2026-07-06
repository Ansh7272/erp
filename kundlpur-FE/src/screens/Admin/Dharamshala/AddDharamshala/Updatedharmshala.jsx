import React, { useState, useEffect } from 'react';
import camera from '../../../../assets/camera.png';
import Swal from 'sweetalert2';
import { backendApiUrl } from '../../../../config/config';
import CircularProgress from '@material-ui/core/CircularProgress';
import axios from 'axios';
import { ReactTransliterate } from 'react-transliterate';
import { Box, Button, Typography } from '@mui/material';
import { resolveUploadImageUrl } from '../../../../utils/dharamshalaImage';
const custumstyle = {
  width: '100%',
  height: '35px',
  background: '#FFFFFF',
  border: '1px solid #C5BFBF',
  borderRadius: '7px',
  paddingLeft: '0.5rem',
  marginBottom: '0.5rem',
};
function Updatedharmshala({ setOpen, updatedata }) {
  const [lan, setlan] = useState(false);
  const [dharamshalaname, setdharamshalaname] = useState('');
  const [status, setstatus] = useState(1);
  const [description, setdescription] = useState('');
  /** Server-stored image key only (string). */
  const [existingImageKey, setExistingImageKey] = useState('');
  /** New file from file input, if user picked one */
  const [newImageFile, setNewImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [showloader, setshowloader] = useState(false);

  useEffect(() => {
    if (!updatedata) return;
    setdharamshalaname(updatedata?.name ?? '');
    setdescription(updatedata?.desc ?? '');
    setstatus(updatedata?.status ?? 1);
    const key =
      updatedata?.image1 ??
      updatedata?.Image1 ??
      updatedata?.image ??
      '';
    setExistingImageKey(key != null && key !== '' ? String(key).trim() : '');
    setNewImageFile(null);
    setPreviewUrl('');
  }, [updatedata]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const displaySrc =
    previewUrl ||
    (existingImageKey ? resolveUploadImageUrl(existingImageKey) : '') ||
    camera;

  const handlesubmit = async (e) => {
    e.preventDefault();

    try {
      setshowloader(true);
      const fd = new FormData();
      fd.set('name', dharamshalaname);
      fd.set('desc', description);
      fd.set('status', status);
      fd.set('id', updatedata?.dharmasala_id);
      if (newImageFile instanceof File) {
        fd.append('image1', newImageFile);
      }
      axios.defaults.headers.put[
        'Authorization'
      ] = `Bearer ${sessionStorage.getItem('token')}`;

      const res = await axios.put(`${backendApiUrl}room/dharmashala`, fd);

      console.log(res.data);
      if (res.data.status) {
        setOpen(false);
        setshowloader(false);
        Swal.fire('Great!', res.data.message, 'success');
      }
    } catch (error) {
      setshowloader(false);
      Swal.fire(
        'Error!',
        error?.response?.data?.message || error?.message || String(error),
        'error',
      );
    }
  };

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          my: 2,
          ml: 2,
        }}
      >
        <Typography variant="body1">Change language:</Typography>
        <Button
          variant={lan ? 'outlined' : 'contained'}
          sx={{
            borderColor: '#C8C8C8',
            fontSize: 12,
            minWidth: 100,
            padding: 0.5,
            color: lan ? '#656565' : '#fff',
          }}
          onClick={() => setlan(false)}
        >
          Hindi
        </Button>
        <Button
          onClick={() => setlan(true)}
          variant={lan ? 'contained' : 'outlined'}
          sx={{
            borderColor: '#C8C8C8',
            fontSize: 12,
            minWidth: 100,
            padding: 0.5,
            color: lan ? '#fff' : '#656565',
          }}
        >
          English
        </Button>
      </Box>
      <div className="cash-donation-div">
        <div className="cash-donation-container-innser">
          <form onSubmit={handlesubmit}>
            {lan ? (
              <>
                <div style={{ marginTop: '0.2rem' }}>
                  <label htmlFor="dharamshalaname">Dharanshala Name</label>
                  <input
                    style={{ width: '100%', marginTop: '0.2rem' }}
                    type="textarea"
                    id="dharamshalaname"
                    placeholder="enter the description"
                    className="forminput_add_user10"
                    value={dharamshalaname}
                    name="dharamshalaname"
                    onChange={(e) => setdharamshalaname(e.target.value)}
                  />
                </div>
                <div style={{ marginTop: '1.2rem' }}>
                  <label htmlFor="fromNo">Dharamshala Description</label>
                  <textarea
                    style={{
                      width: '99.8%',
                      marginTop: '0.2rem',
                      height: '100px',
                    }}
                    id="fromNo"
                    placeholder="enter the description"
                    className="forminput_add_user10"
                    value={description}
                    name="description"
                    onChange={(e) => setdescription(e.target.value)}
                  />
                </div>
              </>
            ) : (
              <>
                <div style={{ marginTop: '0.2rem' }}>
                  <label htmlFor="dharamshalaname">Dharanshala Name</label>
                  <ReactTransliterate
                    placeholder="enter the description"
                    style={custumstyle}
                    id="full-name"
                    required
                    value={dharamshalaname}
                    onChangeText={(dharamshalaname) => {
                      setdharamshalaname(dharamshalaname);
                    }}
                    onChange={(e) => setdharamshalaname(e.target.value)}
                    lang="hi"
                  />
                </div>
                <div style={{ marginTop: '1.2rem' }}>
                  <label htmlFor="fromNo">Dharamshala Description</label>
                  <ReactTransliterate
                    placeholder="enter the description"
                    style={custumstyle}
                    id="full-name"
                    required
                    value={description}
                    onChangeText={(description) => {
                      setdescription(description);
                    }}
                    onChange={(e) => setdescription(e.target.value)}
                    lang="hi"
                  />
                </div>
              </>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'center',
                width: '100%',
                flexDirection: 'column',
              }}
            >
              <div className="main_img_divvvv">
                <img
                  className="dharamshala_imgggg"
                  src={displaySrc}
                  alt=""
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = camera;
                  }}
                />
              </div>

              <div className="formdivvv_imf">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) {
                      setNewImageFile(null);
                      setPreviewUrl('');
                      return;
                    }
                    setNewImageFile(file);
                    setPreviewUrl((prev) => {
                      if (prev && prev.startsWith('blob:')) {
                        URL.revokeObjectURL(prev);
                      }
                      return URL.createObjectURL(file);
                    });
                  }}
                />
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-around',

                width: '100%',
                flexDirection: 'column',
              }}
            >
              <label htmlFor="dharamshalaname">Select Status</label>
              <select
                style={{ height: '35px', borderRadius: '4px' }}
                value={status}
                onChange={(e) => setstatus(e.target.value)}
              >
                <option value={0}>Deactivate</option>
                <option value={1}>Active</option>
              </select>
            </div>
            <div className="save-div-btn">
              <button type="submit" className="save-div-btn-btn">
                {showloader ? (
                  <CircularProgress
                    style={{
                      width: '21px',
                      height: '21px',
                      color: 'white',
                    }}
                  />
                ) : (
                  'Save'
                )}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="save-div-btn-btn-cancel"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default Updatedharmshala;
