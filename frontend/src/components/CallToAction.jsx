import React from "react";
const CallToAction=()=>{
    return(
        <section className="bg-blue-900 text-white py-12">
            <div className="container mx-auto text-center">
                <h2 className="text-3xl font-bold mb-4">
                    Ready to join the renewable reveloution?
                </h2>
                <p className="mb-6">
                    Take action and start trading energy for sustainble future today.
                </p>
                <button className="bg-white text-blue-900 px-6 py-3 rouded-lg font-bold shadow-md hover:bg-gray-100 transform transition duration-300 hover:scale-105">
                    Join Now
                </button>
            </div>
        </section>
    );
};
export default CallToAction;