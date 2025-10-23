import { getActiveTabURL } from "./utils.js";

// adding a new bookmark row to the popup
const addNewBookmark = (bookmarks, bookmark) => {
  const bookmarkTitleElement = document.createElement("div");
  const controlsElement = document.createElement("div");
  const newBookmarkElement = document.createElement("div");

  bookmarkTitleElement.textContent = bookmark.desc;
  bookmarkTitleElement.className = "bookmark-title";
  controlsElement.className = "bookmark-controls";

  setBookmarkAttributes("play", onPlay, controlsElement);
  setBookmarkAttributes("delete", onDelete, controlsElement);

  newBookmarkElement.id = "bookmark-" + bookmark.time;
  newBookmarkElement.className = "bookmark";
  newBookmarkElement.setAttribute("timestamp", bookmark.time);

  newBookmarkElement.appendChild(bookmarkTitleElement);
  newBookmarkElement.appendChild(controlsElement);
  bookmarks.appendChild(newBookmarkElement);
};

const viewBookmarks = (currBookmarks = []) => {
    const bookmarksElement = document.getElementById("bookmarks");
    bookmarksElement.innerHTML = "";

    if(currBookmarks.length > 0){
        for(let i=0; i<currBookmarks.length; i++){
            const bookmark = currBookmarks[i];
            addNewBookmark(bookmarksElement, bookmark);
        }
    }else{
        bookmarksElement.innerHTML = `<i class="row"> No Bookmarks to show! </i>`;
    }
};

const onPlay = async e => {
    const bookmarkTime = e.target.parentElement.parentElement.getAttribute("timestamp");
    const activeTab = await getActiveTabURL();

    chrome.tabs.sendMessage(
        activeTab.id,
        {
            type: "PLAY",
            value: bookmarkTime
        }
    );
};

const onDelete = async e => {
    const activeTab = await getActiveTabURL();
    const bookmarkTime = e.target.parentElement.parentElement.getAttribute("timestamp");

    const bookmarkElementToDelete = document.getElementById(`bookmark-${bookmarkTime}`);

    bookmarkElementToDelete.parentElement.removeChild(bookmarkElementToDelete);

    chrome.tabs.sendMessage(
        activeTab.id,
        {
            type: "DELETE",
            value: bookmarkTime
        }, viewBookmarks
    );
};

const setBookmarkAttributes =  (src, eventListener, controlParentElement) => {
    const controlElement = document.createElement("img");

    controlElement.src = "assets/" + src + ".png";
    controlElement.title = src;
    controlElement.className = "control-button";
    controlElement.addEventListener("click", eventListener);

    controlParentElement.appendChild(controlElement);
};

document.addEventListener("DOMContentLoaded", async () => {
    const activeTab = await getActiveTabURL();
    const queryParameters = activeTab.url.split("?")[1];
    const urlParameters = new URLSearchParams(queryParameters);
    
    
    const currVideoId = urlParameters.get("v");

    if(activeTab.url.includes("youtube.com/watch") && currVideoId) {
        // get existing bookmarks from chrome storage
        chrome.storage.sync.get([currVideoId], (data) => {
            const bookmarks = data[currVideoId] ? JSON.parse(data[currVideoId]) : [];
            // display the bookmarks in the popup
            viewBookmarks(bookmarks);
        });
    }else{
        // show error message
        const container = document.getElementsByClassName("container")[0];
        container.innerHTML = 
        `<div class="title">
            <p> This is not a valid YouTube video page. </p>
        </div>`;
    }

});
