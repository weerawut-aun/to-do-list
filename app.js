const alert = document.querySelector(".alert");
const form = document.querySelector(".form-task");
const task = document.getElementById("task");
const submitBtn = document.querySelector(".btn-submit");
// task list
const container = document.querySelector(".list-container");
// list
const list = document.querySelector(".list-items");
// Button Clear
const clearBtn = document.querySelector(".btn-clear");

// tabs
const tabContainer = document.querySelector(".tabs-container");

// edite option
let editElement;
let editID;
let editFlag = false;
// Gobal
let allItems = [];

form.addEventListener("submit", addItems);
clearBtn.addEventListener("click", clearItems);

window.addEventListener("DOMContentLoaded", function () {
  allItems = getLocalStorage();
  displayTabs();
  // setupItems();
  filterItems("all");
});

function addItems(e) {
  e.preventDefault();

  const value = task.value;
  const id = new Date().getTime().toString();

  if (value && !editFlag) {
    //  createListItem(id, value,false);
    // argument 3 is Default Parameter
    createListItem(id, value);
    displayAlert("item added to the list", "sucess");

    // set local storage
    addItemToLocalStorage(id, value);
    setBackToDefault();
    filterItems(getCurrentTabId());
  } else if (value && editFlag) {
    editElement.innerHTML = value;
    displayAlert("value changed", "sucess");

    editLocalStorage(editID, value);
    setBackToDefault();
    filterItems(getCurrentTabId());
  } else {
    displayAlert("please enter value", "danger");
  }
}

function displayAlert(text, action) {
  alert.textContent = text;
  alert.classList.add(`alert-${action}`);

  setTimeout(() => {
    alert.textContent = "";
    alert.classList.remove(`alert-${action}`);
  }, 1000);
}
// clear all items
function clearItems() {
  const items = document.querySelectorAll(".list-item");

  if (items.length > 0) {
    items.forEach(function (item) {
      list.removeChild(item);
    });
  }
  displayAlert("empty list", "danger");
  container.classList.remove("show-container");
  setBackToDefault();
  localStorage.removeItem("task");
  allItems = [];
  filterItems(getCurrentTabId());
}

function deleteItem(e) {
  const element = e.currentTarget.parentElement.parentElement;
  const id = element.dataset.id;

  list.removeChild(element);

  if (list.children.length === 0) {
    container.classList.remove("show-container");
  }

  displayAlert("items remove", "danger");
  setBackToDefault();
  removeFromLocalStorage(id);
  filterItems(getCurrentTabId());
}

function editItem(e) {
  const element = e.currentTarget.parentElement.parentElement;

  editElement = e.currentTarget.parentElement.previousElementSibling;
  task.value = editElement.innerHTML;
  editFlag = true;
  editID = element.dataset.id;

  submitBtn.textContent = "edit";
}
// checked input box
function checkedItem(e) {
  const checkbox = e.currentTarget;
  const element = checkbox.parentElement;
  let text = checkbox.nextElementSibling;
  const id = element.dataset.id;
  const checked = checkbox.checked;
  if (checked) {
    text.classList.add("line-through");
  } else {
    text.classList.remove("line-through");
  }
  checkedLocalStorage(id, checked);
  filterItems(getCurrentTabId());
}
// **** set back to default ****
function setBackToDefault() {
  task.value = "";
  editFlag = false;
  editID = "";
  submitBtn.textContent = "submit";
}

// **** Local Storage ****
function addItemToLocalStorage(id, value) {
  const task = { id, value, isCompleted: false };

  allItems.push(task);
  localStorage.setItem("task", JSON.stringify(allItems));
}

function removeFromLocalStorage(id) {
  allItems = allItems.filter(function (item) {
    if (item.id !== id) {
      return item;
    }
  });

  localStorage.setItem("task", JSON.stringify(allItems));
}

function editLocalStorage(id, value) {
  allItems = allItems.map(function (item) {
    if (item.id === id) {
      item.value = value;
    }
    return item;
  });
  localStorage.setItem("task", JSON.stringify(allItems));
}
// set checked to localstorage
function checkedLocalStorage(id, checked) {
  allItems.forEach(function (item) {
    if (item.id === id) {
      item.isCompleted = checked;
    }
  });
  localStorage.setItem("task", JSON.stringify(allItems));
}

function getLocalStorage() {
  return localStorage.getItem("task")
    ? JSON.parse(localStorage.getItem("task"))
    : [];
}

// setup items
function setupItems() {
  if (allItems.length > 0) {
    // items.forEach(function (item) {
    //   createListItem(item.id, item.value, item.isCompleted);
    // });
    container.classList.add("show-container");
  }
}

function createListItem(id, value, isChecked = false) {
  const element = document.createElement("article");
  let attr = document.createAttribute("data-id");
  attr.value = id;
  element.setAttributeNode(attr);
  element.classList.add("list-item");
  element.innerHTML = `
     <input type="checkbox" class="input-checkbox" ${
       isChecked ? "checked" : ""
     } />
            <p class="title ${isChecked ? "line-through" : ""}">${value}</p>
            <div class="btn-container">
              <button type="button" class="edit-btn">
                <i class="fa-solid fa-arrow-rotate-right"></i>
              </button>
              <button type="button" class="delete-btn">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
    `;
  const checkedToDo = element.querySelector(".input-checkbox");
  checkedToDo.addEventListener("click", checkedItem);
  const deleteBtn = element.querySelector(".delete-btn");
  deleteBtn.addEventListener("click", deleteItem);
  const editBtn = element.querySelector(".edit-btn");
  editBtn.addEventListener("click", editItem);

  // append child
  list.appendChild(element);
}

// tab buttons
function displayTabs() {
  const categories = ["all", "active", "complete"];

  const categoryBtn = categories
    .map(function (category, index) {
      const activeClass = index === 0 ? "active" : " ";
      return ` <button class="btn-tab ${activeClass}" data-id=${category}>${category}</button>`;
    })
    .join(" ");

  tabContainer.innerHTML = categoryBtn;

  const tabBtn = tabContainer.querySelectorAll(".btn-tab");

  tabBtn.forEach(function (button) {
    button.addEventListener("click", function (e) {
      const categoryId = e.currentTarget.dataset.id;
      setActiveButton(e.currentTarget);

      filterItems(categoryId);
    });
  });
}

function setActiveButton(clickButton) {
  const allButtons = document.querySelectorAll(".btn-tab");

  allButtons.forEach(function (button) {
    button.classList.remove("active");
  });

  clickButton.classList.add("active");
}

function filterItems(category) {
  let filtedList = [];

  if (category === "all") {
    filtedList = allItems;
  } else if (category === "active") {
    filtedList = allItems.filter(function (item) {
      return item.isCompleted === false;
    });
  } else if (category === "complete") {
    filtedList = allItems.filter(function (item) {
      return item.isCompleted === true;
    });
  }

  displayList(filtedList);
}

function displayList(filtedList) {
  list.innerHTML = "";
  if (filtedList.length > 0) {
    filtedList.forEach(function (item) {
      createListItem(item.id, item.value, item.isCompleted);
    });
    container.classList.add("show-container");
  } else {
    list.innerHTML = `<p class="list-item">ไม่มีรายการในหมวดหมู่นี้</p>`;
  }
}

function getCurrentTabId() {
  const activeBtn = tabContainer.querySelector(".btn-tab.active");
  return activeBtn ? activeBtn.dataset.id : "all";
}
