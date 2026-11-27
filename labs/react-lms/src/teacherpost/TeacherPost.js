import React from "react";
const formatDate = new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",timeZone:"UTC"});
// New standalone implementation of the original authoring display pattern.
export default function TeacherPost({item,userName}) {
  return <div className="teacher-post">
    <span className="avatar" aria-hidden="true">{userName.firstName[0]}{userName.lastName[0]}</span>
    <div>
      <p><strong>{item.title}</strong></p>
      <p>{userName.firstName} {userName.lastName}</p>
      <small><time dateTime={item.createdAt}>{formatDate.format(new Date(item.createdAt))}</time></small>
      <p>{item.content}</p>
    </div>
  </div>;
}
